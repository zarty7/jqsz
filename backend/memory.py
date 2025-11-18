from conversations import get_all_conversations, insert_conversation, search_conversations, get_conversations_by_session


class Memory:
    def __init__(self):
        self.conversations = get_all_conversations()

    def add_conversation(self, conversation: dict, session_id: str):
        """Add a new conversation to memory."""
        id = insert_conversation(conversation, session_id)
        convs = get_conversations_by_session(session_id)
        self.conversations[session_id] = convs

    def get_by_session_id(self, session_id: str):
        """Retrieve conversations for a specific session."""
        # [{'id': '462014062345986300', 'content': {'user_message': 'Hello, how are you?', 'ai_message': "I'm fine, thank you!"}, 'timestamp': 1763277551.109031}, {'id': '462014062345986301', 'content': {'user_message': '你好，我叫小麦', 'ai_message': '你好，小麦！很高兴认识你～有什么我可以帮你的吗？'}, 'timestamp': 1763278282.721298}, ...]
        # 从数据库刷新该 session 的对话数据
        convs = get_conversations_by_session(session_id)
        if convs:
            self.conversations[session_id] = convs
        return convs

    def get_recent_conversations(self, session_id: str, top_k: int = 5):
        """Retrieve recent conversations for a specific session."""
        # 从数据库刷新该 session 的对话数据
        convs = get_conversations_by_session(session_id)
        if convs:
            self.conversations[session_id] = convs
            return convs[-top_k:]
        return []
    
    def get_related_conversations(self, query: str, session_id: str, top_k: int = 5):
        """Retrieve related conversations based on a query."""
        # 使用向量搜索获取相关对话
        # [{'content': {'user_message': '介绍一下你自己。', 'ai_message': '你好，小麦！我是 **Kimi**，一个由 **月之暗面科技有限公司（Moonshot AI）** 开发的 人工智能助手。我的目标是通过清晰、准确和有帮助的回答来协助你。我可以帮助 你解答各种问题，提供信息，或者协助你完成一些任务。我擅长中文和英文，并且 会尽力提供有用和准确的回答。很高兴认识你！有什么我可以帮你的吗？'}, 'id': '462014062345986303'}, {'content': {'user_message': '你好，我叫小麦', 'ai_message': '你好，小麦！很高兴认识你～有什么我可以帮你的吗？'}, ...]
        return search_conversations(query, session_id=session_id, top_k=top_k)

    def get_all_conversations(self):
        """Retrieve all conversations grouped by session_id."""
        # 从数据库获取所有对话记录
        return get_all_conversations()

global_memory = Memory()  # Singleton instance of Memory


if __name__ == "__main__":
    session_id = "db5d7b7c-6bf4-4f43-97b2-5c36f5cab5da"
    # conv = global_memory.get_conversations_by_session(session_id)
    # print(conv)

    related_convs = global_memory.get_related_conversations("你是谁？", session_id=session_id, top_k=3)
    print(related_convs)