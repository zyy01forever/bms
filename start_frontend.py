import os
import subprocess

# 启动Vue前端服务
frontend_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "bms_frontend")
print("启动Vue前端服务...")
subprocess.run(["npm", "run", "dev"], cwd=frontend_dir)