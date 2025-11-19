from langchain_community.embeddings import FakeEmbeddings
from FlagEmbedding import BGEM3FlagModel

# 初始化 embedding 函数
embedding_model = BGEM3FlagModel(
    model_name_or_path="BAAI/bge-m3",
    device='cpu',
    use_fp16=False,
)

# 初始化 embedding 函数
fakeEmbeddings = FakeEmbeddings(size=1024)

from langchain.chat_models import init_chat_model
from dotenv import load_dotenv
import os
from pathlib import Path

# 使用绝对路径加载 .env 文件
env_path = Path(__file__).parent / ".env"
load_dotenv(env_path, override=True)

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


from parsers import docx_parser, pdf_parser, excel_parser, standard_parser, pptx_parser

ACCEPTABLE_FILE_TYPES = {
    "pdf": pdf_parser,
    "docx": docx_parser,
    "xlsx": excel_parser,
    "pptx": pptx_parser,
    "txt": standard_parser,
    "md": standard_parser,
}

if __name__ == "__main__":
    doc = "这是一个测试文档。"
    query = "这是一个测试查询。"

    # doc_vector = embedding_function.embed_documents([doc])
    # query_vector = embedding_function.embed_query(query)

    # print("文档向量：", doc_vector)
    # print("查询向量：", query_vector)