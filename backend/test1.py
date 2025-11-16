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

if __name__ == "__main__":
    test_timestamp()