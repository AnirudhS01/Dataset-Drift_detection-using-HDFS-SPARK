from hdfs import InsecureClient
import os

class HDFSBackend:
    def __init__(self):
        hdfs_url = os.environ.get("HDFS_URL", "http://namenode:9870")
        hdfs_user = os.environ.get("HDFS_USER", "root")
        self.client = InsecureClient(hdfs_url, user=hdfs_user)
        
        pass

    def upload(self, local_path: str, hdfs_path: str):
        try:
            self.client.makedirs(os.path.dirname(hdfs_path))
        except Exception:
            pass
        self.client.upload(hdfs_path, local_path, overwrite=True)
        
    def download(self, hdfs_path: str, local_path: str):
        self.client.download(hdfs_path, local_path, overwrite=True)
        
    def list_files(self, hdfs_path: str):
        try:
            self.client.makedirs(hdfs_path)
            return self.client.list(hdfs_path)
        except Exception:
            return []
