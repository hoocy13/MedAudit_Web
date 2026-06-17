import axios from 'axios'
import { ElMessage } from 'element-plus'

const request = axios.create({
  // 不设 baseURL，走 Vite proxy 的 /api 前缀
  timeout: 60000, // 上传大文件需要较长超时
})

// 响应拦截器：统一错误处理
request.interceptors.response.use(
  (response) => response,
  (error) => {
    const msg =
      error.response?.data?.detail ||
      error.response?.data?.message ||
      error.message ||
      '请求失败'
    ElMessage.error(msg)
    return Promise.reject(error)
  }
)

export default request
