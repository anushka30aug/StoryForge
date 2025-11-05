# backend/emergentintegrations/llm/chat.py

import asyncio

class UserMessage:
    def __init__(self, text: str):
        self.text = text

class LlmChat:
    def __init__(self, api_key: str, session_id: str, system_message: str = ""):
        self.api_key = api_key
        self.session_id = session_id
        self.system_message = system_message
        self.model_provider = None
        self.model_name = None

    def with_model(self, provider: str, model: str):
        self.model_provider = provider
        self.model_name = model
        return self

    async def send_message(self, user_message: UserMessage):
        # For now, just mock a random topic
        await asyncio.sleep(0.5)
        return "A brave astronaut discovers a hidden alien civilization on Mars."
