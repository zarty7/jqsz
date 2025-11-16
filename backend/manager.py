from langchain_community.embeddings import FakeEmbeddings

# 初始化 embedding 函数
fakeEmbeddings = FakeEmbeddings(size=1024)

from langchain.chat_models import init_chat_model
from dotenv import load_dotenv
import os

load_dotenv(".env", override=True)

# 初始化聊天模型
deepseek_chat = init_chat_model(
    model="deepseek-chat",
    openai_api_key=os.environ.get('DEEPSEEK_API_KEY'),
    base_url=os.environ.get('DEEPSEEK_API_BASE_URL'),
)

from pymilvus import MilvusClient

MILVUS_HOST = os.getenv("MILVUS_HOST")
MILVUS_PORT = os.getenv("MILVUS_PORT")
MILVUS_DB_NAME = os.getenv("MILVUS_DB_NAME")

# 初始化 Milvus 客户端
milvus_client = MilvusClient(
    host = MILVUS_HOST,
    port = MILVUS_PORT,
    db_name = MILVUS_DB_NAME
)


ACCEPTABLE_FILE_TYPES = [
    "pdf",
    "docx",
    "xlsx",
]