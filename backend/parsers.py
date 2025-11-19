from langchain_text_splitters import RecursiveCharacterTextSplitter
from docx import Document
import docx
import pandas
from knowledgebase import insert_knowledge
from pptx import Presentation

class docx_parser:
    @staticmethod
    def word_text_analysis(file_path: str) -> dict:
        doc = docx.Document(file_path)
        # 读取段落
        paras = [para.text for para in doc.paragraphs if para.text.strip() != '']
        # 读取表格并转换为 Markdown 格式
        tables = []
        for idx, table in enumerate(doc.tables, start=1):
            markdown_table, headers = docx_parser._table_to_markdown(table, table_index=idx)
            tables.append((markdown_table, headers))

        return {
            "paragraphs": paras,
            "tables": tables  # [(table1, headers1), (table2, headers2), ...]
        }

    @staticmethod
    def _table_to_markdown(table, table_index: int = None) -> tuple:
        """将 Word 表格转换为 Markdown 格式的字符串，并返回表头
        
        Returns:
            tuple: (markdown_table, headers) - Markdown 表格字符串和表头列表
        """
        markdown_lines = []
        
        # 添加表格标题
        if table_index is not None:
            markdown_lines.append(f"**表格 {table_index}**\n")
        
        # 获取表格的行数和列数
        rows = table.rows
        if len(rows) == 0:
            return ("", [])
        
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
        
        return ("\n".join(markdown_lines), header_cells)
    
    @staticmethod
    def split_document(file_path: str, chunk_size: int = 300, chunk_overlap: int = 100):
        import os
        document = docx_parser.word_text_analysis(file_path)
        filename = os.path.basename(file_path)
        texts = []
        
        # 处理段落文本：切分并添加文档标识
        if document["paragraphs"]:
            text_content = "\n\n".join(document["paragraphs"])
            text_splitter = RecursiveCharacterTextSplitter(
                chunk_size=chunk_size, 
                chunk_overlap=chunk_overlap
            )
            text_chunks = text_splitter.split_text(text_content)
            
            for idx, chunk in enumerate(text_chunks, start=1):
                # 为每个文本分块添加标识
                chunk_with_context = f"**文档**: {filename}\n**内容分块**: {idx}/{len(text_chunks)}\n\n{chunk}"
                texts.append(chunk_with_context)
        
        # 处理表格：作为完整块，带上表头信息
        for table_content, headers in document["tables"]:
            # 添加文档信息和表头信息
            header_info = f"**表头**: {', '.join(headers)}" if headers else ""
            table_with_context = f"**文档**: {filename}\n{header_info}\n\n{table_content}"
            texts.append(table_with_context)
        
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
            for page_num, page in enumerate(pdf.pages, start=1):
                # 提取文本
                text = page.extract_text()
                if text and text.strip():
                    paragraphs.append(text.strip())
                
                # 提取表格并转换为 Markdown
                page_tables = page.extract_tables()
                for table_idx, table in enumerate(page_tables, start=1):
                    if table:
                        markdown_table, headers = pdf_parser._table_to_markdown(table, page_num=page_num, table_index=table_idx)
                        tables.append((markdown_table, headers))
        
        return {
            "paragraphs": paragraphs,
            "tables": tables  # [(table1, headers1), (table2, headers2), ...]
        }
    
    @staticmethod
    def _table_to_markdown(table: list, page_num: int = None, table_index: int = None) -> tuple:
        """将 PDF 表格（二维列表）转换为 Markdown 格式的字符串，并返回表头
        
        Returns:
            tuple: (markdown_table, headers) - Markdown 表格字符串和表头列表
        """
        if not table or len(table) == 0:
            return ("", [])
        
        markdown_lines = []
        
        # 添加表格标题
        if page_num is not None and table_index is not None:
            markdown_lines.append(f"**第 {page_num} 页 - 表格 {table_index}**\n")
        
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
        
        return ("\n".join(markdown_lines), header_cells)
    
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
        import os
        document = pdf_parser.pdf_text_analysis(file_path)
        filename = os.path.basename(file_path)
        texts = []
        
        # 处理段落文本：切分并添加文档标识
        if document["paragraphs"]:
            text_content = "\n\n".join(document["paragraphs"])
            text_splitter = RecursiveCharacterTextSplitter(
                chunk_size=chunk_size,
                chunk_overlap=chunk_overlap
            )
            text_chunks = text_splitter.split_text(text_content)
            
            for idx, chunk in enumerate(text_chunks, start=1):
                # 为每个文本分块添加标识
                chunk_with_context = f"**文档**: {filename}\n**内容分块**: {idx}/{len(text_chunks)}\n\n{chunk}"
                texts.append(chunk_with_context)
        
        # 处理表格：作为完整块，带上表头信息
        for table_content, headers in document["tables"]:
            # 添加文档信息和表头信息
            header_info = f"**表头**: {', '.join(headers)}" if headers else ""
            table_with_context = f"**文档**: {filename}\n{header_info}\n\n{table_content}"
            texts.append(table_with_context)
        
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
    

class standard_parser:
    @staticmethod
    def split_document(file_path: str, chunk_size: int = 300, chunk_overlap: int = 100):
        """
        解析并分割标准文本文件（如 TXT、MD）
        
        Args:
            file_path: 文本文件路径
            chunk_size: 分块大小
            chunk_overlap: 分块重叠大小
            
        Returns:
            list: 分割后的文本块列表
        """
        import os
        filename = os.path.basename(file_path)
        
        with open(file_path, 'r', encoding='utf-8') as f:
            text_content = f.read()
        
        text_splitter = RecursiveCharacterTextSplitter(
            chunk_size=chunk_size,
            chunk_overlap=chunk_overlap
        )
        text_chunks = text_splitter.split_text(text_content)
        
        # 为每个分块添加文档标识
        texts = []
        for idx, chunk in enumerate(text_chunks, start=1):
            chunk_with_context = f"**文档**: {filename}\n**内容分块**: {idx}/{len(text_chunks)}\n\n{chunk}"
            texts.append(chunk_with_context)
        
        return texts
    
    @staticmethod
    def insert_chunks_to_kb(file_path: str, source: str = None, chunk_size: int = 300, chunk_overlap: int = 100):
        """
        将标准文本文件切分后插入到知识库
        
        Args:
            file_path: 文本文件路径
            source: 知识来源，默认为文件路径
            chunk_size: 分块大小
            chunk_overlap: 分块重叠大小
            
        Returns:
            list: 插入的知识ID列表
        """
        if source is None:
            source = file_path
        
        texts = standard_parser.split_document(file_path, chunk_size, chunk_overlap)
        ids = []
        
        for text in texts:
            knowledge_id = insert_knowledge({
                "content": text,
                "source": source
            })
            ids.append(knowledge_id)
        
        print(f"成功插入 {len(ids)} 条知识到知识库")
        return ids


class pptx_parser:
    @staticmethod
    def pptx_text_analysis(file_path: str) -> dict:
        """
        解析 PowerPoint 文件，提取文本和表格
        
        Args:
            file_path: PPTX 文件路径
            
        Returns:
            dict: 包含幻灯片内容和表格的字典
        """
        prs = Presentation(file_path)
        slides_content = []
        tables = []
        
        for slide_idx, slide in enumerate(prs.slides, start=1):
            slide_text = []
            table_count = 0
            
            # 提取幻灯片标题和内容
            for shape in slide.shapes:
                # 提取文本框内容
                if hasattr(shape, "text") and shape.text.strip():
                    slide_text.append(shape.text.strip())
                
                # 提取表格并转换为 Markdown
                if shape.has_table:
                    table_count += 1
                    markdown_table, headers = pptx_parser._table_to_markdown(shape.table, slide_num=slide_idx, table_index=table_count)
                    tables.append((markdown_table, headers))
            
            if slide_text:
                slides_content.append(f"### 幻灯片 {slide_idx}\n" + "\n".join(slide_text))
        
        return {
            "slides": slides_content,
            "tables": tables  # [(table1, headers1), (table2, headers2), ...]
        }
    
    @staticmethod
    def _table_to_markdown(table, slide_num: int = None, table_index: int = None) -> tuple:
        """将 PowerPoint 表格转换为 Markdown 格式的字符串，并返回表头
        
        Returns:
            tuple: (markdown_table, headers) - Markdown 表格字符串和表头列表
        """
        markdown_lines = []
        
        # 添加表格标题
        if slide_num is not None and table_index is not None:
            markdown_lines.append(f"**幻灯片 {slide_num} - 表格 {table_index}**\n")
        
        # 获取表格的行
        rows = list(table.rows)  # 转换为列表以支持切片
        if len(rows) == 0:
            return ("", [])
        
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
        
        return ("\n".join(markdown_lines), header_cells)
    
    @staticmethod
    def split_document(file_path: str, chunk_size: int = 300, chunk_overlap: int = 100):
        """
        解析并分割 PowerPoint 文档
        
        Args:
            file_path: PPTX 文件路径
            chunk_size: 分块大小
            chunk_overlap: 分块重叠大小
            
        Returns:
            list: 分割后的文本块列表
        """
        import os
        document = pptx_parser.pptx_text_analysis(file_path)
        filename = os.path.basename(file_path)
        texts = []
        
        # 处理幻灯片内容：切分并添加文档标识
        if document["slides"]:
            text_content = "\n\n".join(document["slides"])
            text_splitter = RecursiveCharacterTextSplitter(
                chunk_size=chunk_size,
                chunk_overlap=chunk_overlap
            )
            text_chunks = text_splitter.split_text(text_content)
            
            for idx, chunk in enumerate(text_chunks, start=1):
                # 为每个内容分块添加标识
                chunk_with_context = f"**文档**: {filename}\n**内容分块**: {idx}/{len(text_chunks)}\n\n{chunk}"
                texts.append(chunk_with_context)
        
        # 处理表格：作为完整块，带上表头信息
        for table_content, headers in document["tables"]:
            # 添加文档信息和表头信息
            header_info = f"**表头**: {', '.join(headers)}" if headers else ""
            table_with_context = f"**文档**: {filename}\n{header_info}\n\n{table_content}"
            texts.append(table_with_context)
        
        return texts
    
    @staticmethod
    def insert_chunks_to_kb(file_path: str, source: str = None, chunk_size: int = 300, chunk_overlap: int = 100):
        """
        将 PowerPoint 文档切分后插入到知识库
        
        Args:
            file_path: PPTX 文件路径
            source: 知识来源，默认为文件路径
            chunk_size: 分块大小
            chunk_overlap: 分块重叠大小
            
        Returns:
            list: 插入的知识ID列表
        """
        if source is None:
            source = file_path
        
        texts = pptx_parser.split_document(file_path, chunk_size, chunk_overlap)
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

    # pdf_texts = pdf_parser.split_document("C:\\Users\\linmu\\Desktop\\杂项\\rag测试文件\\【1】23级专业分流分班情况表（20241217公示版）.pdf")
    # for i in range(10):
    #     print(pdf_texts[i])

    # excel_texts = excel_parser.split_document("./files/excel1.xlsx", chunk_rows=5)
    # for i, text in enumerate(excel_texts):
    #     print(f"--- 第 {i+1} 段 ---")
    #     print(text)

    # ids = docx_parser.insert_chunks_to_kb("./files/word1.docx")

    # ids = pdf_parser.insert_chunks_to_kb("./files/pdf1.pdf")
    pass