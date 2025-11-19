from manager import fakeEmbeddings

def test_embedding():
    docs = [
        {
            "user_message": "Hello, how are you?",
            "ai_message": "I'm fine, thank you!"
        },
        {
            "user_message": "What's the weather like today?",
            "ai_message": "It's sunny and warm."
        }
    ]
    vector = fakeEmbeddings.embed_documents(docs)
    print(vector[0][:10], vector[1][:10])  # 打印前100个维度

def test_timestamp():
    from datetime import datetime

    now = datetime.now()
    timestamp = now.timestamp()
    print("当前时间戳：", timestamp)

def bge():
    from FlagEmbedding import BGEM3FlagModel

    doc = "测试文本"
    query = "测试提问"

    # 需要先实例化模型
    model = BGEM3FlagModel(
        model_name_or_path="BAAI/bge-m3",
        device='cpu',
        use_fp16=False,
    )
    
    doc_vector = model.encode([doc])['dense_vecs']
    query_vector = model.encode([query])['dense_vecs']

    print("文档向量前10维：", doc_vector[0][:10])
    print("查询向量前10维：", query_vector[0][:10])    

def test_spliter():
    from parsers import pdf_parser, docx_parser, excel_parser, pptx_parser, standard_parser

    pdf_texts = pdf_parser.split_document("C:\\Users\\linmu\\Desktop\\杂项\\rag测试文件\\【1】23级专业分流分班情况表（20241217公示版）.pdf")
    for i in range(10):
        print(pdf_texts[i])

if __name__ == "__main__":
    # test_timestamp()
    # bge()
    test_spliter()