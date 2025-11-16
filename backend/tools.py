from langchain.tools import tool
from langchain_community.tools import DuckDuckGoSearchRun, DuckDuckGoSearchResults
import json
from knowledgebase import search_knowledge

@tool
def search_internet(query: str) -> str:
    """Search the internet for information."""
    search = DuckDuckGoSearchResults(
        output_format="json"
    )
    result = search.invoke(query)
    return json.loads(result)


@tool
def search_knowledge_base(query: str) -> str:
    """Search the knowledge base for information."""
    # Placeholder implementation
    return search_knowledge(query)


if __name__ == "__main__":
    query = "哆啦A梦的作者是谁？"
    result = search_internet.invoke({"query": query})
    print(f"Search results for '{query}':\n{result[0]['snippet']}")