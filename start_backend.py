import os
import subprocess

# 启动Django后端服务
print("启动Django后端服务...")
subprocess.run(["python", "manage.py", "runserver"], cwd=os.path.dirname(os.path.abspath(__file__)))