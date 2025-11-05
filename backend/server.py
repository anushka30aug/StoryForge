from fastapi import FastAPI, APIRouter, HTTPException, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, ConfigDict, EmailStr
from typing import List
import uuid
from datetime import datetime, timezone, timedelta
import bcrypt
import jwt
import google.generativeai as genai
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

# Example (if you have routers)
# from routes import auth
# app.include_router(auth.router)

app = FastAPI()
app.add_middleware( 
    CORSMiddleware,
    allow_origins=["*"],  # your frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
) 
# Load environment variables 
ROOT_DIR = Path(__file__).parent
load_dotenv()
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))
for m in genai.list_models():
    print(m.name)

mongo_url = os.environ['MONGO_URL'] 
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Check connection on startup
@app.on_event("startup")
async def startup_db_client():
    try: 
        await client.admin.command('ping')
        logging.info("✅ Successfully connected to MongoDB!")
        print("✅ Successfully connected to MongoDB!")  # visible in console
    except Exception as e:
        logging.error(f"❌ MongoDB connection failed: {e}")
        print(f"❌ MongoDB connection failed: {e}")

# JWT Configuration
JWT_SECRET = os.environ.get('JWT_SECRET_KEY')
JWT_ALGORITHM = os.environ.get('JWT_ALGORITHM', 'HS256')
JWT_EXPIRATION = int(os.environ.get('JWT_EXPIRATION_MINUTES', 43200))

# Security
security = HTTPBearer()


@app.get("/")
def read_root():
    return {"message": "Backend running successfully!"}

api_router = APIRouter(prefix="/api")

class UserCreate(BaseModel):
    username: str
    email: EmailStr
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    username: str
    email: str
    created_at: str

class UserProfile(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    username: str
    email: str
    total_likes: int
    total_views: int
    total_comments: int
    created_at: str

class StoryCreate(BaseModel):
    topic: str
    content: str

class Story(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    user_id: str
    username: str
    topic: str
    content: str
    likes_count: int = 0
    views_count: int = 0
    comments_count: int = 0
    created_at: str

class CommentCreate(BaseModel):
    content: str

class Comment(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    story_id: str
    user_id: str
    username: str
    content: str
    created_at: str

class TopicResponse(BaseModel):
    topic: str

class AuthResponse(BaseModel):
    token: str
    user: User

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def create_token(user_id: str) -> str:
    expiration = datetime.now(timezone.utc) + timedelta(minutes=JWT_EXPIRATION)
    payload = {'user_id': user_id, 'exp': expiration}
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)) -> dict:
    try:
        token = credentials.credentials
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        user_id = payload.get('user_id')
        user = await db.users.find_one({'id': user_id}, {'_id': 0, 'password_hash': 0})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

# ============ Auth Routes ============
@api_router.post("/auth/signup", response_model=AuthResponse)
async def signup(user_data: UserCreate):
    existing_user = await db.users.find_one({'email': user_data.email})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")

    existing_username = await db.users.find_one({'username': user_data.username})
    if existing_username:
        raise HTTPException(status_code=400, detail="Username already taken")

    user_id = str(uuid.uuid4())
    user_doc = {
        'id': user_id,
        'username': user_data.username,
        'email': user_data.email,
        'password_hash': hash_password(user_data.password),
        'created_at': datetime.now(timezone.utc).isoformat()
    }

    await db.users.insert_one(user_doc)
    user = User(id=user_id, username=user_data.username, email=user_data.email, created_at=user_doc['created_at'])
    token = create_token(user_id)
    return AuthResponse(token=token, user=user)

@api_router.post("/auth/login", response_model=AuthResponse)
async def login(credentials: UserLogin):
    print("Login attempt for:", credentials.email)
    user = await db.users.find_one({'email': credentials.email})
    if not user or not verify_password(credentials.password, user['password_hash']):
        raise HTTPException(status_code=401, detail="Invalid email or password")
 
    user_obj = User(id=user['id'], username=user['username'], email=user['email'], created_at=user['created_at'])
    token = create_token(user['id'])
    return AuthResponse(token=token, user=user_obj)

# ============ Story Routes ============
@api_router.post("/stories", response_model=Story)
async def create_story(story_data: StoryCreate, current_user: dict = Depends(get_current_user)):
    print("Creating story for user:", current_user['username'])
    story_id = str(uuid.uuid4())
    story_doc = {
        'id': story_id,
        'user_id': current_user['id'],
        'username': current_user['username'],
        'topic': story_data.topic,
        'content': story_data.content,
        'likes_count': 0,
        'views_count': 0,
        'comments_count': 0,
        'created_at': datetime.now(timezone.utc).isoformat()
    }
    await db.stories.insert_one(story_doc)
    return Story(**story_doc)

@api_router.get("/stories", response_model=List[Story])
async def get_all_stories():
    stories = await db.stories.find({}, {'_id': 0}).sort('created_at', -1).to_list(1000)
    return stories

@api_router.get("/stories/{story_id}", response_model=Story)
async def get_story(story_id: str):
    await db.stories.update_one({'id': story_id}, {'$inc': {'views_count': 1}})
    story = await db.stories.find_one({'id': story_id}, {'_id': 0})
    if not story:
        raise HTTPException(status_code=404, detail="Story not found")
    return story

@api_router.post("/stories/{story_id}/like")
async def like_story(story_id: str, current_user: dict = Depends(get_current_user)):
    existing_like = await db.likes.find_one({'story_id': story_id, 'user_id': current_user['id']})
    if existing_like:
        await db.likes.delete_one({'id': existing_like['id']})
        await db.stories.update_one({'id': story_id}, {'$inc': {'likes_count': -1}})
        return {'liked': False}
    else:
        like_id = str(uuid.uuid4())
        like_doc = {'id': like_id, 'story_id': story_id, 'user_id': current_user['id'], 'created_at': datetime.now(timezone.utc).isoformat()}
        await db.likes.insert_one(like_doc)
        await db.stories.update_one({'id': story_id}, {'$inc': {'likes_count': 1}})
        return {'liked': True}

@api_router.get("/stories/{story_id}/comments", response_model=List[Comment])
async def get_comments(story_id: str):
    comments = await db.comments.find({'story_id': story_id}, {'_id': 0}).sort('created_at', -1).to_list(1000)
    return comments

@api_router.post("/stories/{story_id}/comments", response_model=Comment)
async def add_comment(story_id: str, comment_data: CommentCreate, current_user: dict = Depends(get_current_user)):
    comment_id = str(uuid.uuid4())
    comment_doc = {
        'id': comment_id,
        'story_id': story_id,
        'user_id': current_user['id'],
        'username': current_user['username'],
        'content': comment_data.content,
        'created_at': datetime.now(timezone.utc).isoformat()
    }
    await db.comments.insert_one(comment_doc)
    await db.stories.update_one({'id': story_id}, {'$inc': {'comments_count': 1}})
    return Comment(**comment_doc) 

# ============ Topic Generation (OpenAI) ============
@app.post("/api/topics/generate")
async def generate_topic():
    try:
        model = genai.GenerativeModel("models/gemini-2.5-flash")
        response = model.generate_content(
    "Generate one short, creative story topic (not a summary or idea). "
    "It must be mysterious, suspenseful, or thought-provoking, but doesn't reveal the story but creates mystery. "
    "Keep it between 8–15 words. Return only the topic text without quotes or extra lines."
)
        return {"topic": response.text}
    except Exception as e:
        print("Gemini topic generation error:", e)
        raise HTTPException(status_code=500, detail=str(e))

    
# ============ User Profile Routes ============
@api_router.get("/users/me", response_model=UserProfile)
async def get_user_profile(current_user: dict = Depends(get_current_user)):
    user_stories = await db.stories.find({'user_id': current_user['id']}, {'_id': 0}).to_list(1000)
    total_likes = sum(story['likes_count'] for story in user_stories)
    total_views = sum(story['views_count'] for story in user_stories)
    total_comments = sum(story['comments_count'] for story in user_stories)

    return UserProfile(
        id=current_user['id'],
        username=current_user['username'],
        email=current_user['email'],
        total_likes=total_likes,
        total_views=total_views,
        total_comments=total_comments,
        created_at=current_user['created_at']
    )

@api_router.get("/users/me/stories", response_model=List[Story])
async def get_user_stories(current_user: dict = Depends(get_current_user)):
    stories = await db.stories.find({'user_id': current_user['id']}, {'_id': 0}).sort('created_at', -1).to_list(1000)
    return stories

# Include router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
) 
 
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()


if __name__ == "__main__":
    import uvicorn
    port = int(os.environ.get("PORT", 8000))  # use random/dynamic port if provided
    uvicorn.run("server:app", host="0.0.0.0", port=port)
