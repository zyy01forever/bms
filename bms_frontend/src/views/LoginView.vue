<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { ElMessage } from 'element-plus'

const router = useRouter()
const authStore = useAuthStore()

const loginForm = ref({
  username: '',
  password: ''
})

const loading = ref(false)

const handleLogin = async () => {
  if (!loginForm.value.username || !loginForm.value.password) {
    ElMessage.warning('请输入用户名和密码')
    return
  }
  
  loading.value = true
  
  const result = await authStore.login(loginForm.value.username, loginForm.value.password)
  
  if (result.success) {
    ElMessage.success('登录成功')
    router.push('/books')
  } else {
    ElMessage.error(result.message)
  }
  
  loading.value = false
}
</script>

<template>
  <div class="login-container">
    <el-card class="login-card" shadow="hover" :body-style="{ padding: '40px' }">
      <h2 class="login-title">图书管理系统</h2>
      <el-form :model="loginForm" label-position="top" style="margin-top: 30px;">
        <el-form-item label="用户名">
          <el-input
            v-model="loginForm.username"
            placeholder="请输入用户名"
            prefix-icon="el-icon-user"
            clearable
          />
        </el-form-item>
        
        <el-form-item label="密码">
          <el-input
            v-model="loginForm.password"
            type="password"
            placeholder="请输入密码"
            prefix-icon="el-icon-lock"
            show-password
            @keyup.enter="handleLogin"
          />
        </el-form-item>
        
        <el-form-item>
          <el-button
            type="primary"
            :loading="loading"
            @click="handleLogin"
            style="width: 100%; padding: 12px; font-size: 16px;"
          >
            登录
          </el-button>
        </el-form-item>
      </el-form>
      
      <div class="login-tip">
        <el-tag type="info" effect="light">
          测试账号: admin / 密码: admin123
        </el-tag>
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 90vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  width: 60vw;
}

.login-card {
  width: 100%;
  min-width: 400px;
  max-width: 600px;
  border-radius: 16px;
  box-shadow: 0 12px 48px rgba(0, 0, 0, 0.15);
  background-color: white;
  border: none;
}

.login-title {
  text-align: center;
  font-size: 32px;
  font-weight: 700;
  color: #2c3e50;
  margin-bottom: 30px;
  margin-top: 20px;
}

.login-tip {
  margin-top: 20px;
  text-align: center;
}

/* 表单样式优化 */
.el-form-item {
  margin-bottom: 25px;
}

.el-form-item__label {
  font-size: 16px;
  font-weight: 500;
  color: #333;
}

.el-input {
  font-size: 16px;
}

/* 适配小屏幕 */
@media (max-width: 768px) {
  .login-card {
    min-width: 320px;
    max-width: 400px;
  }
  
  .login-title {
    font-size: 24px;
  }
}

/* 适配大屏幕 */
@media (min-width: 1920px) {
  .login-card {
    max-width: 700px;
  }
  
  .login-title {
    font-size: 36px;
  }
  
  .el-form-item__label {
    font-size: 18px;
  }
  
  .el-input {
    font-size: 18px;
  }
}
</style>