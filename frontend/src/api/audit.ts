import request from './request'

export interface TaskStatusResponse {
  task_id: string
  status: 'pending' | 'processing' | 'success' | 'completed' | 'failed'
  progress?: number
  message?: string
}

export interface UploadResponse {
  task_id: string
  status: string
  message?: string
}

/**
 * 上传 PPTX 文件
 */
export function uploadPPTX(file: File): Promise<UploadResponse> {
  const formData = new FormData()
  formData.append('file', file)
  return request.post('/api/audit/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }).then(res => res.data)
}

/**
 * 查询任务状态
 */
export function getTaskStatus(taskId: string): Promise<TaskStatusResponse> {
  return request.get(`/api/audit/${taskId}`).then(res => res.data)
}

/**
 * 获取报告 URL（供 iframe 使用）
 */
export function getReportUrl(taskId: string): string {
  return `/api/audit/${taskId}/report`
}
