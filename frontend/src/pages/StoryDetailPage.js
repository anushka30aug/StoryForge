import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardHeader, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Textarea } from '../components/ui/textarea';
import { Avatar, AvatarFallback } from '../components/ui/avatar';
import { Heart, MessageCircle, Eye, ArrowLeft, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import api from '../utils/api';

export default function StoryDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [story, setStory] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [liked, setLiked] = useState(false);
  const [loading, setLoading] = useState(true);
  const [commentLoading, setCommentLoading] = useState(false);

  useEffect(() => {
    fetchStory();
    fetchComments();
    checkLikeStatus();
  }, [id]);

  const fetchStory = async () => {
    try {
      const response = await api.get(`/stories/${id}`);
      setStory(response.data);
    } catch (error) {
      toast.error('Failed to load story');
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const fetchComments = async () => {
    try {
      const response = await api.get(`/stories/${id}/comments`);
      setComments(response.data);
    } catch (error) {
      console.error('Failed to load comments');
    }
  };

  const checkLikeStatus = async () => {
    try {
      const response = await api.get(`/stories/${id}/like-status`);
      setLiked(response.data.liked);
    } catch (error) {
      console.error('Failed to check like status');
    }
  };

  const handleLike = async () => {
    try {
      const response = await api.post(`/stories/${id}/like`);
      setLiked(response.data.liked);
      
      // Update story likes count
      setStory({
        ...story,
        likes_count: response.data.liked ? story.likes_count + 1 : story.likes_count - 1,
      });
    } catch (error) {
      toast.error('Failed to like story');
    }
  };

  const handleComment = async () => {
    if (!newComment.trim()) return;

    setCommentLoading(true);
    try {
      const response = await api.post(`/stories/${id}/comments`, {
        content: newComment.trim(),
      });
      setComments([response.data, ...comments]);
      setNewComment('');
      setStory({ ...story, comments_count: story.comments_count + 1 });
      toast.success('Comment added!');
    } catch (error) {
      toast.error('Failed to add comment');
    } finally {
      setCommentLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" data-testid="loading-spinner">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 content-with-mobile-nav" data-testid="story-detail-page">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        <Button
          variant="ghost"
          onClick={() => navigate('/')}
          className="mb-4 h-10"
          data-testid="back-button"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Home
        </Button>

        {/* Story Card */}
        <Card className="fade-in border-0 shadow-sm" data-testid="story-card">
          <CardHeader className="space-y-4">
            <div className="flex items-center space-x-3">
              <Avatar className="w-10 h-10 sm:w-12 sm:h-12" data-testid="story-author-avatar">
                <AvatarFallback className="bg-gradient-to-br from-emerald-400 to-teal-500 text-white font-medium">
                  {story.username.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-medium text-gray-800" data-testid="story-author-name">{story.username}</p>
                <p className="text-xs sm:text-sm text-gray-500" data-testid="story-date">
                  {new Date(story.created_at).toLocaleDateString('en-US', {
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </p>
              </div>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-800" data-testid="story-title">{story.topic}</h1>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="story-content text-gray-700 text-base leading-relaxed" data-testid="story-content">
              {story.content}
            </div>
            
            <div className="flex flex-wrap items-center gap-3 pt-4 border-t">
              <Button
                variant={liked ? 'default' : 'outline'}
                onClick={handleLike}
                className={`btn-hover h-11 ${liked ? 'bg-rose-500 hover:bg-rose-600 text-white' : ''}`}
                data-testid="like-button"
              >
                <Heart className={`w-4 h-4 mr-2 ${liked ? 'fill-current' : ''}`} />
                {story.likes_count}
              </Button>
              <div className="flex items-center space-x-2 text-gray-600 px-3" data-testid="comments-count">
                <MessageCircle className="w-4 h-4" />
                <span className="font-medium">{story.comments_count}</span>
              </div>
              <div className="flex items-center space-x-2 text-gray-600 px-3" data-testid="views-count">
                <Eye className="w-4 h-4" />
                <span className="font-medium">{story.views_count}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Comments Section */}
        <Card className="fade-in border-0 shadow-sm" data-testid="comments-section">
          <CardHeader>
            <h2 className="text-xl sm:text-2xl font-semibold text-gray-800" data-testid="comments-title">Comments</h2>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Add Comment */}
            <div className="space-y-3" data-testid="add-comment-form">
              <Textarea
                placeholder="Share your thoughts..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                className="min-h-[100px]"
                data-testid="comment-textarea"
              />
              <Button
                onClick={handleComment}
                disabled={commentLoading || !newComment.trim()}
                className="btn-hover bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white w-full sm:w-auto h-11 shadow-md"
                data-testid="post-comment-button"
              >
                {commentLoading ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : null}
                Post Comment
              </Button>
            </div>

            {/* Comments List */}
            <div className="space-y-4 pt-4" data-testid="comments-list">
              {comments.length === 0 ? (
                <p className="text-gray-500 text-center py-8" data-testid="no-comments-message">
                  No comments yet. Be the first to comment!
                </p>
              ) : (
                comments.map((comment) => (
                  <div key={comment.id} className="flex space-x-3 p-4 bg-gray-50 rounded-lg" data-testid={`comment-${comment.id}`}>
                    <Avatar className="w-9 h-9">
                      <AvatarFallback className="bg-gradient-to-br from-blue-400 to-cyan-500 text-white">
                        {comment.username.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <p className="font-medium text-gray-800" data-testid={`comment-author-${comment.id}`}>{comment.username}</p>
                        <span className="text-xs text-gray-500" data-testid={`comment-date-${comment.id}`}>
                          {new Date(comment.created_at).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-gray-700 text-sm" data-testid={`comment-content-${comment.id}`}>{comment.content}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}