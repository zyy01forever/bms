<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import type { Book } from '../api/bookService'
import { bookService } from '../api/bookService'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Edit, Delete, Search } from '@element-plus/icons-vue'

const router = useRouter()
const authStore = useAuthStore()

const books = ref<Book[]>([])
const loading = ref(false)
const error = ref('')
const searchQuery = ref('')

// Form state
const formVisible = ref(false)
const editingBook = ref<Book | null>(null)
const form = ref({
  title: '',
  author: '',
  publisher: '',
  publication_date: '',
  isbn: '',
  price: 0
})

// Fetch all books with search query
const fetchBooks = async () => {
  loading.value = true
  try {
    if (searchQuery.value.trim()) {
      books.value = await bookService.searchBooks(searchQuery.value)
    } else {
      books.value = await bookService.getBooks()
    }
    error.value = ''
  } catch (err) {
    error.value = '获取图书列表失败'
    ElMessage.error('获取图书列表失败')
    console.error(err)
  } finally {
    loading.value = false
  }
}

// Handle search
const handleSearch = () => {
  fetchBooks()
}

// Clear search
const clearSearch = () => {
  searchQuery.value = ''
  fetchBooks()
}

// Add or update book
const handleSubmit = async () => {
  if (!form.value.title || !form.value.author || !form.value.isbn) {
    ElMessage.warning('请填写必填字段')
    return
  }

  try {
    if (editingBook.value) {
      // Update existing book
      await bookService.updateBook(editingBook.value.id!, form.value)
      ElMessage.success('图书信息更新成功')
    } else {
      // Add new book
      await bookService.createBook(form.value)
      ElMessage.success('图书添加成功')
    }
    
    // Reset form and fetch updated books
    handleCancel()
    fetchBooks()
  } catch (err) {
    console.error(err)
    ElMessage.error(editingBook.value ? '更新失败' : '添加失败')
  }
}

// Edit book
const editBook = (book: Book) => {
  editingBook.value = book
  form.value = {
    title: book.title,
    author: book.author,
    publisher: book.publisher,
    publication_date: book.publication_date,
    isbn: book.isbn,
    price: book.price
  }
  formVisible.value = true
}

// Delete book
const deleteBook = async (book: Book) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除图书《${book.title}》吗？`,
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    await bookService.deleteBook(book.id!)
    ElMessage.success('图书删除成功')
    fetchBooks()
  } catch (err) {
    if (err !== 'cancel') {
      console.error(err)
      ElMessage.error('删除失败')
    }
  }
}

// Cancel form
const handleCancel = () => {
  formVisible.value = false
  editingBook.value = null
  form.value = {
    title: '',
    author: '',
    publisher: '',
    publication_date: '',
    isbn: '',
    price: 0
  }
}

// Logout
const handleLogout = async () => {
  try {
    await ElMessageBox.confirm(
      '确定要退出登录吗？',
      '退出确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'info'
      }
    )
    
    authStore.logout()
    router.push('/')
    ElMessage.success('已退出登录')
  } catch (err) {
    // User canceled logout
  }
}

// Fetch books on mount
onMounted(() => {
  fetchBooks()
})
</script>

<template>
  <div class="app-container">
    <el-container>
      <el-header class="app-header">
        <div class="header-left">
          <h1 class="app-title">图书管理系统</h1>
        </div>
        <div class="header-right">
          <el-dropdown @command="handleLogout">
            <el-button type="primary" round>
              {{ authStore.username }} <el-icon class="el-icon--right"><arrow-down /></el-icon>
            </el-button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="logout">退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>
      
      <el-main>
        <!-- Error message -->
        <el-alert
          v-if="error"
          type="error"
          :title="error"
          show-icon
          closable
          @close="error = ''"
          style="margin-bottom: 20px;"
        />
        
        <!-- Search box -->
        <el-form :inline="true" style="margin-bottom: 20px; width: 100%;">
          <el-form-item>
            <el-input
              v-model="searchQuery"
              placeholder="搜索图书名称、作者、出版社或ISBN"
              style="width: 400px; border-radius: 20px;"
              @keyup.enter="handleSearch"
              clearable
              @clear="clearSearch"
            >
              <template #append>
                <el-button @click="handleSearch" type="primary" style="border-radius: 0 20px 20px 0;">
                  <el-icon><Search /></el-icon>
                </el-button>
              </template>
            </el-input>
          </el-form-item>
        </el-form>
        
        <!-- Add book button -->
        <el-button type="primary" @click="formVisible = true" style="margin-bottom: 20px;">
          <el-icon><Plus /></el-icon>
          添加新书
        </el-button>
        
        <!-- Books list -->
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span>图书列表</span>
            </div>
          </template>
          
          <el-table
            :data="books"
            stripe
            border
            :loading="loading"
            style="width: 100%;"
            v-loading="loading"
          >
            <el-table-column prop="id" label="ID" width="80" />
            <el-table-column prop="title" label="书名" min-width="200" />
            <el-table-column prop="author" label="作者" min-width="150" />
            <el-table-column prop="publisher" label="出版社" min-width="150" />
            <el-table-column prop="publication_date" label="出版日期" width="150" />
            <el-table-column prop="isbn" label="ISBN" width="180" />
            <el-table-column prop="price" label="价格" width="100" />
            <el-table-column label="操作" width="200" fixed="right">
              <template #default="{ row }">
                <el-button
                  type="primary"
                  size="small"
                  @click="editBook(row)"
                  style="margin-right: 5px;"
                >
                  <el-icon><Edit /></el-icon>
                  编辑
                </el-button>
                <el-button
                  type="danger"
                  size="small"
                  @click="deleteBook(row)"
                >
                  <el-icon><Delete /></el-icon>
                  删除
                </el-button>
              </template>
            </el-table-column>
          </el-table>
          
          <!-- Empty state -->
          <div v-if="books.length === 0 && !loading" class="empty-state">
            <el-empty description="暂无图书数据" />
          </div>
        </el-card>
        
        <!-- Add/Edit book dialog -->
        <el-dialog
          v-model="formVisible"
          :title="editingBook ? '编辑图书' : '添加新书'"
          width="600px"
        >
          <el-form :model="form" label-width="100px" style="max-height: 500px; overflow-y: auto;">
            <el-form-item label="书名" required>
              <el-input v-model="form.title" placeholder="请输入书名" />
            </el-form-item>
            
            <el-form-item label="作者" required>
              <el-input v-model="form.author" placeholder="请输入作者" />
            </el-form-item>
            
            <el-form-item label="出版社">
              <el-input v-model="form.publisher" placeholder="请输入出版社" />
            </el-form-item>
            
            <el-form-item label="出版日期">
              <el-date-picker
                v-model="form.publication_date"
                type="date"
                placeholder="选择出版日期"
                format="YYYY-MM-DD"
                value-format="YYYY-MM-DD"
                style="width: 100%;"
              />
            </el-form-item>
            
            <el-form-item label="ISBN" required>
              <el-input v-model="form.isbn" placeholder="请输入ISBN号" />
            </el-form-item>
            
            <el-form-item label="价格">
              <el-input-number
                v-model="form.price"
                :min="0"
                :precision="2"
                :step="0.01"
                placeholder="请输入价格"
                style="width: 100%;"
              />
            </el-form-item>
          </el-form>
          
          <template #footer>
            <span class="dialog-footer">
              <el-button @click="handleCancel">取消</el-button>
              <el-button type="primary" @click="handleSubmit">确定</el-button>
            </span>
          </template>
        </el-dialog>
      </el-main>
    </el-container>
  </div>
</template>

<style scoped>
.app-container {
  height: 100vh;
  display: flex;
  flex-direction: column;
}

.app-header {
  background-color: #409EFF;
  color: white;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 20px;
  height: 60px;
}

.header-left {
  display: flex;
  align-items: center;
}

.app-title {
  margin: 0;
  font-size: 20px;
  font-weight: 500;
}

.header-right {
  display: flex;
  align-items: center;
}

.app-main {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
  background-color: #f5f7fa;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.empty-state {
  text-align: center;
  padding: 50px 0;
}

.dialog-footer {
  text-align: right;
}
</style>