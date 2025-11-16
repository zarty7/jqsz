from manager import deepseek_chat
from langchain.agents import create_agent
from langchain.messages import SystemMessage, HumanMessage, AIMessage, ToolMessage, AIMessageChunk
from tools import search_internet, search_knowledge_base
from prompt import system_prompt_template
from string import Template
from memory import global_memory

tools = [search_internet, search_knowledge_base]

agent = create_agent(
    model=deepseek_chat,
    tools=tools
)


def ask_agent(question: str, session_id: str) -> str:
    related_convs = global_memory.get_related_conversations(question, session_id=session_id, top_k=10)
    recent_convs = global_memory.get_recent_conversations(session_id=session_id, top_k=30)

    system_prompt = system_prompt_template.substitute({
        "related_conversation": related_convs,
        "recent_conversation": recent_convs
    })

    aimessage = ''
    for chunk in agent.stream(
        {
            "messages": [
                SystemMessage(system_prompt),
                HumanMessage(content=question)
            ]
        },
        stream_mode="messages"
    ):
        if isinstance(chunk[0], AIMessageChunk):
            print(chunk[0].content, end="", flush=True)
            aimessage += chunk[0].content
        elif isinstance(chunk[0], ToolMessage):
            print(f"\n[Tool Output]: {chunk[0].content}\n", end="", flush=True)
    new_conversation = {
        "user_message": question,
        "ai_message": aimessage
    }
    global_memory.add_conversation(new_conversation, session_id=session_id)


if __name__ == "__main__":
    session_id = "db5d7b7c-6bf4-4f43-97b2-5c36f5cab5da"
    while True:
        message = input("\n请输入您的问题: ")
        if message.lower() in ["exit", "quit"]:
            break
        ask_agent(message, session_id=session_id)