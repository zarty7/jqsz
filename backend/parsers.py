from langchain_text_splitters import RecursiveCharacterTextSplitter
from docx import Document
import docx
import pandas
from knowledgebase import insert_knowledge

class docx_parser:
    @staticmethod
    def word_text_analysis(file_path: str) -> dict:
        doc = docx.Document(file_path)
        # 读取段落
        paras = [para.text for para in doc.paragraphs if para.text.strip() != '']
        # 读取表格并转换为 Markdown 格式
        tables = []
        for table in doc.tables:
            markdown_table = docx_parser._table_to_markdown(table)
            tables.append(markdown_table)

        return {
            "paragraphs": paras,
            "tables": tables
        }

    @staticmethod
    def _table_to_markdown(table) -> str:
        """将 Word 表格转换为 Markdown 格式的字符串"""
        markdown_lines = []
        
        # 获取表格的行数和列数
        rows = table.rows
        if len(rows) == 0:
            return ""
        
        # 处理表头（第一行）
        header_cells = [cell.text.strip() for cell in rows[0].cells]
        markdown_lines.append("| " + " | ".join(header_cells) + " |")
        
        # 添加分隔线
        separator = "| " + " | ".join(["---"] * len(header_cells)) + " |"
        markdown_lines.append(separator)
        
        # 处理数据行（从第二行开始）
        for row in rows[1:]:
            row_cells = [cell.text.strip() for cell in row.cells]
            markdown_lines.append("| " + " | ".join(row_cells) + " |")
        
        return "\n".join(markdown_lines)
    
    @staticmethod
    def split_document(file_path: str, chunk_size: int = 300, chunk_overlap: int = 100):
        document = docx_parser.word_text_analysis(file_path)

        # 将字典内容合并为文本字符串
        text_content = "\n\n".join(document["paragraphs"])
        if document["tables"]:
            text_content += "\n\n" + "\n\n".join(document["tables"])

        text_splitter = RecursiveCharacterTextSplitter(
            chunk_size=chunk_size, 
            chunk_overlap=chunk_overlap
        )
        texts = text_splitter.split_text(text_content)
        # for i, text in enumerate(texts):
        #     print(f"--- 第 {i+1} 段 ---")
        #     print(text)
        
        return texts
    
    @staticmethod
    def insert_chunks_to_kb(file_path: str, source: str = None, chunk_size: int = 300, chunk_overlap: int = 100):
        """
        将 Word 文档切分后插入到知识库
        
        Args:
            file_path: Word 文件路径
            source: 知识来源，默认为文件路径
            chunk_size: 分块大小
            chunk_overlap: 分块重叠大小
            
        Returns:
            list: 插入的知识ID列表
        """
        if source is None:
            source = file_path
        
        texts = docx_parser.split_document(file_path, chunk_size, chunk_overlap)
        ids = []
        
        for text in texts:
            knowledge_id = insert_knowledge({
                "content": text,
                "source": source
            })
            ids.append(knowledge_id)
        
        print(f"成功插入 {len(ids)} 条知识到知识库")
        return ids
    
class pdf_parser:
    @staticmethod
    def pdf_text_analysis(file_path: str) -> dict:
        """
        解析 PDF 文件，提取文本和表格
        
        Args:
            file_path: PDF 文件路径
            
        Returns:
            dict: 包含段落和表格的字典
        """
        import pdfplumber
        
        paragraphs = []
        tables = []
        
        with pdfplumber.open(file_path) as pdf:
            for page in pdf.pages:
                # 提取文本
                text = page.extract_text()
                if text and text.strip():
                    paragraphs.append(text.strip())
                
                # 提取表格并转换为 Markdown
                page_tables = page.extract_tables()
                for table in page_tables:
                    if table:
                        markdown_table = pdf_parser._table_to_markdown(table)
                        tables.append(markdown_table)
        
        return {
            "paragraphs": paragraphs,
            "tables": tables
        }
    
    @staticmethod
    def _table_to_markdown(table: list) -> str:
        """将 PDF 表格（二维列表）转换为 Markdown 格式的字符串"""
        if not table or len(table) == 0:
            return ""
        
        markdown_lines = []
        
        # 处理表头（第一行）
        header_cells = [str(cell).strip() if cell else "" for cell in table[0]]
        markdown_lines.append("| " + " | ".join(header_cells) + " |")
        
        # 添加分隔线
        separator = "| " + " | ".join(["---"] * len(header_cells)) + " |"
        markdown_lines.append(separator)
        
        # 处理数据行（从第二行开始）
        for row in table[1:]:
            row_cells = [str(cell).strip() if cell else "" for cell in row]
            markdown_lines.append("| " + " | ".join(row_cells) + " |")
        
        return "\n".join(markdown_lines)
    
    @staticmethod
    def split_document(file_path: str, chunk_size: int = 300, chunk_overlap: int = 100):
        """
        解析并分割 PDF 文档
        
        Args:
            file_path: PDF 文件路径
            chunk_size: 分块大小
            chunk_overlap: 分块重叠大小
            
        Returns:
            list: 分割后的文本块列表
        """
        document = pdf_parser.pdf_text_analysis(file_path)
        
        # 将字典内容合并为文本字符串
        text_content = "\n\n".join(document["paragraphs"])
        if document["tables"]:
            text_content += "\n\n" + "\n\n".join(document["tables"])
        
        text_splitter = RecursiveCharacterTextSplitter(
            chunk_size=chunk_size,
            chunk_overlap=chunk_overlap
        )
        texts = text_splitter.split_text(text_content)
        
        return texts
    
    @staticmethod
    def insert_chunks_to_kb(file_path: str, source: str = None, chunk_size: int = 300, chunk_overlap: int = 100):
        """
        将 PDF 文档切分后插入到知识库
        
        Args:
            file_path: PDF 文件路径
            source: 知识来源，默认为文件路径
            chunk_size: 分块大小
            chunk_overlap: 分块重叠大小
            
        Returns:
            list: 插入的知识ID列表
        """
        if source is None:
            source = file_path
        
        texts = pdf_parser.split_document(file_path, chunk_size, chunk_overlap)
        ids = []
        
        for text in texts:
            knowledge_id = insert_knowledge({
                "content": text,
                "source": source
            })
            ids.append(knowledge_id)
        
        print(f"成功插入 {len(ids)} 条知识到知识库")
        return ids
    

class excel_parser:
    @staticmethod
    def excel_text_analysis(file_path: str, sheet_name=None) -> dict:
        """
        解析 Excel 文件，提取所有工作表数据
        
        Args:
            file_path: Excel 文件路径
            sheet_name: 指定工作表名称，None 表示读取所有工作表
            
        Returns:
            dict: 包含工作表数据的字典
        """
        import pandas as pd
        
        # 读取 Excel 文件
        if sheet_name:
            sheets = {sheet_name: pd.read_excel(file_path, sheet_name=sheet_name)}
        else:
            sheets = pd.read_excel(file_path, sheet_name=None)
        
        tables = {}
        for name, df in sheets.items():
            # 将 DataFrame 转换为 Markdown 格式
            markdown_table = excel_parser._dataframe_to_markdown(df)
            tables[name] = markdown_table
        
        return {
            "sheets": tables
        }
    
    @staticmethod
    def _dataframe_to_markdown(df: pandas.DataFrame) -> str:
        """将 pandas DataFrame 转换为 Markdown 格式的字符串"""
        import pandas as pd
        
        if df.empty:
            return ""
        
        markdown_lines = []
        
        # 处理表头
        header_cells = [str(col) for col in df.columns]
        markdown_lines.append("| " + " | ".join(header_cells) + " |")
        
        # 添加分隔线
        separator = "| " + " | ".join(["---"] * len(header_cells)) + " |"
        markdown_lines.append(separator)
        
        # 处理数据行
        for _, row in df.iterrows():
            row_cells = [str(cell) if pd.notna(cell) else "" for cell in row]
            markdown_lines.append("| " + " | ".join(row_cells) + " |")
        
        return "\n".join(markdown_lines)
    
    @staticmethod
    def split_document(file_path: str, chunk_rows: int = 50, sheet_name=None):
        """
        解析并分割 Excel 文档，每个分块保留表头
        
        Args:
            file_path: Excel 文件路径
            chunk_rows: 每个分块的数据行数（不包括表头）
            sheet_name: 指定工作表名称，None 表示处理所有工作表
            
        Returns:
            list: 分割后的文本块列表，每块包含表头
        """
        import pandas as pd
        
        # 读取 Excel 文件
        if sheet_name:
            sheets = {sheet_name: pd.read_excel(file_path, sheet_name=sheet_name)}
        else:
            sheets = pd.read_excel(file_path, sheet_name=None)
        
        texts = []
        
        for sheet_name, df in sheets.items():
            if df.empty:
                continue
            
            # 添加工作表标题
            sheet_title = f"## 工作表: {sheet_name}\n\n"
            
            # 按行数分块，每块保留表头
            total_rows = len(df)
            for start_idx in range(0, total_rows, chunk_rows):
                end_idx = min(start_idx + chunk_rows, total_rows)
                chunk_df = df.iloc[start_idx:end_idx]
                
                # 转换为 Markdown
                markdown_table = excel_parser._dataframe_to_markdown(chunk_df)
                chunk_text = sheet_title + markdown_table
                
                # 添加分块信息
                chunk_info = f"\n\n*[第 {start_idx + 1}-{end_idx} 行，共 {total_rows} 行]*"
                texts.append(chunk_text + chunk_info)
        
        return texts
    
    @staticmethod
    def insert_chunks_to_kb(file_path: str, source: str = None, chunk_rows: int = 50, sheet_name=None):
        """
        将 Excel 文档切分后插入到知识库
        
        Args:
            file_path: Excel 文件路径
            source: 知识来源，默认为文件路径
            chunk_rows: 每个分块的数据行数
            sheet_name: 指定工作表名称
            
        Returns:
            list: 插入的知识ID列表
        """
        if source is None:
            source = file_path
        
        texts = excel_parser.split_document(file_path, chunk_rows, sheet_name)
        ids = []
        
        for text in texts:
            knowledge_id = insert_knowledge({
                "content": text,
                "source": source
            })
            ids.append(knowledge_id)
        
        print(f"成功插入 {len(ids)} 条知识到知识库")
        return ids


if __name__ == "__main__":

    # docx_texts = docx_parser.split_document("./files/word1.docx")
    # for i, text in enumerate(docx_texts):
    #     print(f"--- 第 {i+1} 段 ---")
    #     print(text)

    # pdf_texts = pdf_parser.split_document("./files/pdf1.pdf")
    # for i, text in enumerate(pdf_texts):
    #     print(f"--- 第 {i+1} 段 ---")
    #     print(text)

    # excel_texts = excel_parser.split_document("./files/excel1.xlsx", chunk_rows=5)
    # for i, text in enumerate(excel_texts):
    #     print(f"--- 第 {i+1} 段 ---")
    #     print(text)

    # ids = docx_parser.insert_chunks_to_kb("./files/word1.docx")

    ids = pdf_parser.insert_chunks_to_kb("./files/pdf1.pdf")