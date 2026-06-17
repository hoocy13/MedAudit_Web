<template>
  <div class="dashboard">
    <!-- 两栏布局：左侧工作区 + 右侧时间线 -->
    <div class="dashboard-grid">
      <!-- ==================== 左栏 ==================== -->
      <div class="workspace">
        <!-- 上传区域 -->
        <section class="upload-zone" :class="{ 'has-active': activeAudit }">
          <div class="section-label">上传审计文件</div>
          <div class="section-rule"></div>

          <el-upload
            ref="uploadRef"
            class="pptx-uploader"
            drag
            multiple
            :auto-upload="false"
            accept=".pptx"
            :on-change="handleFileChange"
            :on-remove="handleRemove"
          >
            <div class="upload-inner">
              <svg class="upload-crosshair" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.5">
                <circle cx="24" cy="24" r="16" opacity="0.3"/>
                <line x1="24" y1="4" x2="24" y2="16" opacity="0.4"/>
                <line x1="24" y1="32" x2="24" y2="44" opacity="0.4"/>
                <line x1="4" y1="24" x2="16" y2="24" opacity="0.4"/>
                <line x1="32" y1="24" x2="44" y2="24" opacity="0.4"/>
                <circle cx="24" cy="24" r="3" fill="currentColor" opacity="0.5"/>
              </svg>
              <p class="upload-label">拖放 PPTX 文件至此</p>
              <p class="upload-hint">或点击选择 · 支持多选 · 仅 .pptx 格式</p>
            </div>
          </el-upload>

          <button
            class="btn-start"
            :disabled="selectedFiles.length === 0 || uploading"
            @click="submitUpload"
          >
            <span v-if="uploading" class="btn-spinner"></span>
            {{ uploading ? '上传中...' : selectedFiles.length > 1 ? `开始审计 (${selectedFiles.length} 个文件)` : '开始审计' }}
          </button>
        </section>

        <!-- 当前任务详情 -->
        <transition name="slide-up">
          <section v-if="activeAudit" class="task-card">
            <div class="task-header">
              <div class="task-file">
                <span class="status-dot" :class="activeAudit.status"></span>
                <span class="task-filename">{{ activeAudit.filename }}</span>
                <span class="task-status-tag" :class="activeAudit.status">{{ statusLabel(activeAudit.status) }}</span>
              </div>
              <div class="task-toolbar">
                <!-- 进行中：刷新状态 -->
                <button
                  v-if="activeAudit.status === 'pending' || activeAudit.status === 'processing'"
                  class="btn-ghost"
                  @click="refreshStatus(activeAudit)"
                  title="刷新状态"
                >
                  <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16"><path fill-rule="evenodd" d="M15.312 11.424a5.5 5.5 0 01-9.201 2.466l-.312-.311h2.433a.75.75 0 000-1.5H4.233a.75.75 0 00-.75.75v4a.75.75 0 001.5 0v-2.154a7 7 0 0111.704-3.171.75.75 0 01-1.122.998zM4.688 8.576a5.5 5.5 0 019.201-2.466l.312.311h-2.433a.75.75 0 000 1.5h4a.75.75 0 00.75-.75v-4a.75.75 0 00-1.5 0v2.154A7 7 0 013.284 8.46a.75.75 0 001.122.998z" clip-rule="evenodd"/></svg>
                </button>
                <!-- 完成：全屏查看 -->
                <button
                  v-if="activeAudit.status === 'success' || activeAudit.status === 'completed'"
                  class="btn-ghost"
                  @click="openFullscreen(activeAudit)"
                  title="全屏查看报告"
                >
                  <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16"><path d="M12.5 2a.75.75 0 000 1.5h2.69l-5.72 5.72a.75.75 0 101.06 1.06l5.72-5.72V8.5a.75.75 0 001.5 0v-4.5a1 1 0 00-1-1h-4.25z"/><path d="M5.75 4.5a1.25 1.25 0 00-1.25 1.25v8.5c0 .69.56 1.25 1.25 1.25h8.5c.69 0 1.25-.56 1.25-1.25v-3a.75.75 0 00-1.5 0v3a.25.25 0 01-.25.25h-8.5a.25.25 0 01-.25-.25v-8.5a.25.25 0 01.25-.25h3a.75.75 0 000-1.5h-3z"/></svg>
                </button>
                <!-- 完成：下载报告 -->
                <button
                  v-if="activeAudit.status === 'success' || activeAudit.status === 'completed'"
                  class="btn-ghost"
                  @click="downloadReport(activeAudit)"
                  title="下载报告"
                >
                  <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16"><path d="M10 3a.75.75 0 01.75.75v6.69l2.72-2.72a.75.75 0 111.06 1.06l-4 4a.75.75 0 01-1.06 0l-4-4a.75.75 0 111.06-1.06l2.72 2.72V3.75A.75.75 0 0110 3z"/><path d="M3 14.5a.75.75 0 01.75-.75h12.5a.75.75 0 010 1.5H3.75a.75.75 0 01-.75-.75z"/></svg>
                </button>
                <!-- 关闭 -->
                <button class="btn-ghost" @click="resetTask" title="关闭">
                  <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16">
                    <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z"/>
                  </svg>
                </button>
              </div>
            </div>

            <!-- 情况 A：进行中 — 进度条 -->
            <div v-if="activeAudit.status === 'pending' || activeAudit.status === 'processing'" class="task-body">
              <div class="gauge-track">
                <div class="gauge-fill" :style="{ width: activeAudit.progress + '%' }"></div>
                <div class="gauge-label">{{ activeAudit.progress }}%</div>
              </div>
              <p class="task-eta">
                <span class="pulse-dot"></span>
                {{ activeAudit.status === 'pending' ? '排队等待中...' : '审计进行中...' }}
              </p>
            </div>

            <!-- 情况 A：失败 — 错误信息 -->
            <div v-else-if="activeAudit.status === 'failed'" class="task-body">
              <p class="task-error">{{ activeAudit.message || '审计失败，请检查文件格式后重试' }}</p>
            </div>

            <!-- 情况 B：完成 — 整张卡片变为报告预览区 -->
            <div v-else-if="activeAudit.status === 'success' || activeAudit.status === 'completed'" class="report-frame">
              <iframe
                ref="reportIframe"
                :src="getReportUrl(activeAudit.id)"
                scrolling="yes"
                sandbox="allow-same-origin"
                frameborder="0"
              />
            </div>
          </section>
        </transition>
      </div>

      <!-- ==================== 右栏：审计时间线 ==================== -->
      <aside class="timeline-panel">
        <div class="timeline-header">
          <span class="timeline-title">审计记录</span>
          <button
            v-if="audits.length > 0"
            class="btn-text-danger"
            @click="clearHistory"
          >
            清空
          </button>
        </div>

        <!-- 有记录 -->
        <div v-if="audits.length > 0" class="timeline-list">
          <div
            v-for="audit in sortedAudits"
            :key="audit.id"
            class="timeline-entry"
            :class="{ active: activeAudit?.id === audit.id }"
            @click="resumeAudit(audit)"
          >
            <div class="timeline-dot-col">
              <div class="timeline-dot" :class="audit.status"></div>
              <div class="timeline-line"></div>
            </div>
            <div class="timeline-content">
              <span class="timeline-filename">{{ audit.filename }}</span>
              <div class="timeline-meta">
                <span class="timeline-status">{{ statusLabel(audit.status) }}</span>
                <span class="timeline-sep">·</span>
                <span class="timeline-time">{{ formatTime(audit.createdAt) }}</span>
              </div>
              <!-- 进行中的任务显示迷你进度条 -->
              <div v-if="audit.status === 'processing' || audit.status === 'pending'" class="timeline-progress">
                <div class="mini-gauge-track">
                  <div class="mini-gauge-fill" :style="{ width: audit.progress + '%' }"></div>
                </div>
              </div>
              <!-- 完成的任务显示下载链接 -->
              <div v-if="audit.status === 'success' || audit.status === 'completed'" class="timeline-actions" @click.stop>
                <button class="btn-link" @click="downloadReport(audit)">下载报告</button>
              </div>
            </div>
          </div>
        </div>

        <!-- 空状态 -->
        <div v-else class="timeline-empty">
          <svg viewBox="0 0 80 80" fill="none" class="empty-icon">
            <rect x="16" y="10" width="48" height="60" rx="4" stroke="currentColor" stroke-width="1.5" opacity="0.25"/>
            <line x1="26" y1="26" x2="54" y2="26" stroke="currentColor" stroke-width="1.5" opacity="0.2"/>
            <line x1="26" y1="34" x2="48" y2="34" stroke="currentColor" stroke-width="1.5" opacity="0.15"/>
            <line x1="26" y1="42" x2="42" y2="42" stroke="currentColor" stroke-width="1.5" opacity="0.1"/>
            <circle cx="52" cy="52" r="12" stroke="currentColor" stroke-width="1.5" opacity="0.2"/>
            <path d="M52 48v8M48 52h8" stroke="currentColor" stroke-width="1.5" opacity="0.2"/>
          </svg>
          <p>尚无审计记录</p>
          <p class="empty-hint">上传 PPTX 文件开始第一次审计</p>
        </div>
      </aside>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { UploadFile, UploadInstance } from 'element-plus'
import { uploadPPTX, getTaskStatus, getReportUrl } from '../api/audit'

// ======================== 类型 ========================
interface AuditRecord {
  id: string
  filename: string
  status: 'pending' | 'processing' | 'success' | 'completed' | 'failed'
  progress: number
  message: string
  createdAt: number
}

// ======================== 常量 ========================
const STORAGE_KEY = 'medaudit_history'

// ======================== 上传状态 ========================
const uploadRef = ref<UploadInstance>()
const reportIframe = ref<HTMLIFrameElement | null>(null)
const selectedFiles = ref<File[]>([])
const uploading = ref(false)

// ======================== 审计记录 ========================
const audits = ref<AuditRecord[]>([])
const activeAuditId = ref<string | null>(null)
const pollTimers = new Map<string, ReturnType<typeof setInterval>>()

const activeAudit = computed(() =>
  audits.value.find((a) => a.id === activeAuditId.value) ?? null
)

const sortedAudits = computed(() =>
  [...audits.value].sort((a, b) => b.createdAt - a.createdAt)
)

// ======================== 持久化 ========================
function loadAudits() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      audits.value = JSON.parse(raw)
    }
  } catch {
    // 损坏数据忽略
  }
}

function saveAudits() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(audits.value))
}

function addAudit(record: AuditRecord) {
  audits.value.push(record)
  activeAuditId.value = record.id
  saveAudits()
}

function updateAudit(id: string, patch: Partial<AuditRecord>) {
  const idx = audits.value.findIndex((a) => a.id === id)
  if (idx !== -1) {
    audits.value[idx] = { ...audits.value[idx], ...patch }
    saveAudits()
  }
}

// ======================== 文件选择 ========================
function handleFileChange(file: UploadFile) {
  if (file.raw) {
    selectedFiles.value.push(file.raw)
  }
}

function handleRemove(file: UploadFile) {
  const idx = selectedFiles.value.findIndex((f) => f.name === file.name)
  if (idx !== -1) {
    selectedFiles.value.splice(idx, 1)
  }
}

// ======================== 上传 ========================
async function submitUpload() {
  if (selectedFiles.value.length === 0) return
  uploading.value = true
  const filesToUpload = [...selectedFiles.value]
  try {
    for (const file of filesToUpload) {
      const res = await uploadPPTX(file)
      const record: AuditRecord = {
        id: res.task_id,
        filename: file.name,
        status: (res.status as AuditRecord['status']) || 'pending',
        progress: 0,
        message: '',
        createdAt: Date.now(),
      }
      addAudit(record)
      startPolling(record.id)
    }
    ElMessage.success(`已提交 ${filesToUpload.length} 个文件，开始审计`)
    // 清空上传控件
    selectedFiles.value = []
    await nextTick()
    uploadRef.value?.clearFiles()
  } catch {
    // axios 拦截器已处理错误
  } finally {
    uploading.value = false
  }
}

// ======================== 轮询 ========================
function startPolling(taskId: string) {
  stopPolling(taskId)
  const timer = setInterval(async () => {
    try {
      const res = await getTaskStatus(taskId)
      updateAudit(taskId, {
        status: res.status,
        progress: res.progress ?? audits.value.find((a) => a.id === taskId)?.progress ?? 0,
        message: res.message || '',
      })
      if (res.status === 'success' || res.status === 'completed' || res.status === 'failed') {
        stopPolling(taskId)
        if (res.status === 'success' || res.status === 'completed') {
          updateAudit(taskId, { progress: 100 })
        }
      }
    } catch {
      // 网络错误不中断轮询
    }
  }, 3000)
  pollTimers.set(taskId, timer)
}

function stopPolling(taskId: string) {
  const timer = pollTimers.get(taskId)
  if (timer) {
    clearInterval(timer)
    pollTimers.delete(taskId)
  }
}

function stopAllPolling() {
  pollTimers.forEach((timer) => clearInterval(timer))
  pollTimers.clear()
}

// ======================== 操作 ========================
function resumeAudit(audit: AuditRecord) {
  activeAuditId.value = audit.id
  if (audit.status === 'pending' || audit.status === 'processing') {
    startPolling(audit.id)
  }
}

function downloadReport(audit: AuditRecord) {
  window.open(getReportUrl(audit.id), '_blank')
}

async function refreshStatus(audit: AuditRecord) {
  try {
    const res = await getTaskStatus(audit.id)
    updateAudit(audit.id, {
      status: res.status,
      progress: res.progress ?? audit.progress,
      message: res.message || '',
    })
    if (res.status === 'success' || res.status === 'completed' || res.status === 'failed') {
      stopPolling(audit.id)
      if (res.status === 'success' || res.status === 'completed') {
        updateAudit(audit.id, { progress: 100 })
      }
    } else if (res.status === 'pending' || res.status === 'processing') {
      startPolling(audit.id)
    }
    ElMessage.success('状态已刷新')
  } catch {
    // 拦截器已处理
  }
}

function openFullscreen(audit: AuditRecord) {
  window.open(getReportUrl(audit.id), '_blank')
}

function resetTask() {
  if (activeAudit.value) {
    stopPolling(activeAudit.value.id)
  }
  activeAuditId.value = null
}

async function clearHistory() {
  try {
    await ElMessageBox.confirm('将清空所有审计记录（不影响已生成的报告），确认？', '清空记录', {
      confirmButtonText: '确认清空',
      cancelButtonText: '取消',
      type: 'warning',
    })
    stopAllPolling()
    audits.value = []
    activeAuditId.value = null
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // 取消
  }
}

// ======================== 工具函数 ========================
function statusLabel(status: AuditRecord['status']): string {
  const map: Record<string, string> = {
    pending: '排队中',
    processing: '审计中',
    success: '已完成',
    completed: '已完成',
    failed: '失败',
  }
  return map[status] ?? status
}

function formatTime(ts: number): string {
  const d = new Date(ts)
  const now = new Date()
  const isToday =
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()

  const time = d.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
  if (isToday) return `今天 ${time}`
  return d.toLocaleDateString('zh-CN', { month: '2-digit', day: '2-digit' }) + ' ' + time
}

// ======================== 生命周期 ========================
onMounted(() => {
  loadAudits()
  // 恢复未完成任务的轮询
  audits.value.forEach((audit) => {
    if (audit.status === 'pending' || audit.status === 'processing') {
      startPolling(audit.id)
    }
  })
  // 如果有记录，默认选中最新的
  if (audits.value.length > 0 && !activeAuditId.value) {
    activeAuditId.value = sortedAudits.value[0].id
  }
})

onBeforeUnmount(() => {
  stopAllPolling()
})
</script>

<style scoped>
/* ============================================================
   设计令牌
   ============================================================ */
.dashboard {
  --c-bg: #f8f9fb;
  --c-surface: #ffffff;
  --c-border: #e2e6ec;
  --c-border-light: #eef1f5;
  --c-text: #1a1f2e;
  --c-text-secondary: #5c6478;
  --c-text-muted: #9ba3b5;
  --c-primary: #4f46e5;
  --c-primary-soft: #eef2ff;
  --c-amber: #f59e0b;
  --c-rose: #e11d48;
  --c-emerald: #059669;
  --c-red: #dc2626;

  max-width: 1200px;
  margin: 0 auto;
  color: var(--c-text);
}

/* ============================================================
   两栏布局
   ============================================================ */
.dashboard-grid {
  display: grid;
  grid-template-columns: 1fr 360px;
  gap: 24px;
  align-items: start;
}

@media (max-width: 960px) {
  .dashboard-grid {
    grid-template-columns: 1fr;
  }
}

/* ============================================================
   通用组件
   ============================================================ */
.section-label {
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--c-text-muted);
  margin-bottom: 6px;
}

.section-rule {
  height: 1px;
  background: var(--c-border);
  margin-bottom: 20px;
}

/* ============================================================
   上传区域
   ============================================================ */
.upload-zone {
  background: var(--c-surface);
  border: 1px solid var(--c-border);
  border-radius: 10px;
  padding: 28px;
  margin-bottom: 20px;
}

.upload-zone.has-active {
  opacity: 0.7;
  transition: opacity 0.3s;
}

.upload-zone.has-active:hover {
  opacity: 1;
}

:deep(.pptx-uploader .el-upload-dragger) {
  background: var(--c-bg);
  border: 2px dashed var(--c-border) !important;
  border-radius: 8px;
  padding: 40px 24px;
  transition: all 0.2s;
}

:deep(.pptx-uploader .el-upload-dragger:hover) {
  border-color: var(--c-primary) !important;
  background: var(--c-primary-soft);
}

.upload-inner {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.upload-crosshair {
  width: 44px;
  height: 44px;
  color: var(--c-text-muted);
  margin-bottom: 4px;
}

.upload-label {
  font-size: 15px;
  font-weight: 500;
  color: var(--c-text);
}

.upload-hint {
  font-size: 12px;
  color: var(--c-text-muted);
}

.btn-start {
  margin-top: 16px;
  width: 100%;
  height: 44px;
  border: none;
  border-radius: 8px;
  background: var(--c-primary);
  color: #fff;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: background 0.15s;
}

.btn-start:hover:not(:disabled) {
  background: #4338ca;
}

.btn-start:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.btn-spinner {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top-color: #fff;
  border-radius: 50%;
  animation: spin 0.6s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* ============================================================
   任务详情卡片
   ============================================================ */
.task-card {
  background: var(--c-surface);
  border: 1px solid var(--c-border);
  border-radius: 10px;
  overflow: hidden;
  margin-bottom: 20px;
}

.task-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 24px;
  border-bottom: 1px solid var(--c-border-light);
}

.task-file {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.task-filename {
  font-size: 14px;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 320px;
}

.task-status-tag {
  font-size: 11px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 4px;
  flex-shrink: 0;
}

.task-status-tag.pending {
  background: #fef3c7;
  color: #92400e;
}

.task-status-tag.processing {
  background: #fef3c7;
  color: #92400e;
}

.task-status-tag.success,
.task-status-tag.completed {
  background: #d1fae5;
  color: #065f46;
}

.task-status-tag.failed {
  background: #fee2e2;
  color: #991b1b;
}

.task-toolbar {
  display: flex;
  align-items: center;
  gap: 4px;
}

.btn-ghost {
  width: 32px;
  height: 32px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--c-text-muted);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s;
}

.btn-ghost:hover {
  background: var(--c-bg);
  color: var(--c-text);
}

/* ---- 状态指示点 ---- */
.status-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  flex-shrink: 0;
}

.status-dot.pending {
  background: var(--c-amber);
  opacity: 0.5;
}

.status-dot.processing {
  background: var(--c-amber);
  animation: pulse-glow 1.5s ease-in-out infinite;
}

.status-dot.success,
.status-dot.completed {
  background: var(--c-emerald);
}

.status-dot.failed {
  background: var(--c-red);
}

@keyframes pulse-glow {
  0%, 100% { opacity: 1; box-shadow: 0 0 0 0 rgba(245, 158, 11, 0.4); }
  50% { opacity: 0.7; box-shadow: 0 0 0 6px rgba(245, 158, 11, 0); }
}

/* ---- 仪表进度条 ---- */
.gauge-track {
  position: relative;
  height: 28px;
  background: var(--c-bg);
  border-radius: 14px;
  overflow: hidden;
  margin-bottom: 12px;
}

.gauge-fill {
  height: 100%;
  border-radius: 14px;
  background: linear-gradient(90deg, var(--c-amber), var(--c-rose));
  transition: width 0.6s ease;
  min-width: 0;
}

.gauge-label {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 700;
  color: var(--c-text);
  mix-blend-mode: difference;
}

.task-eta {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: var(--c-text-secondary);
}

.pulse-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--c-amber);
  animation: pulse-glow 1.5s ease-in-out infinite;
}

/* ---- 任务内容区 ---- */
.task-body {
  padding: 20px 24px;
}

/* ---- 错误信息 ---- */
.task-error {
  font-size: 13px;
  color: var(--c-red);
  padding: 12px 16px;
  background: #fef2f2;
  border-radius: 6px;
  border: 1px solid #fecaca;
}

/* ---- 报告 iframe（直接作为卡片内容区） ---- */
.report-frame {
  width: 100%;
  height: 600px;
}

.report-frame iframe {
  width: 100%;
  height: 100%;
  border: none;
  display: block;
  background: #fff;
}

/* ============================================================
   右侧时间线面板
   ============================================================ */
.timeline-panel {
  background: var(--c-surface);
  border: 1px solid var(--c-border);
  border-radius: 10px;
  padding: 0;
  position: sticky;
  top: 24px;
  max-height: calc(100vh - 108px);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.timeline-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 18px 20px 14px;
  border-bottom: 1px solid var(--c-border-light);
  flex-shrink: 0;
}

.timeline-title {
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--c-text-muted);
}

.btn-text-danger {
  border: none;
  background: none;
  font-size: 12px;
  color: var(--c-text-muted);
  cursor: pointer;
  padding: 2px 6px;
  border-radius: 4px;
  transition: all 0.15s;
}

.btn-text-danger:hover {
  color: var(--c-red);
  background: #fef2f2;
}

/* ---- 时间线条目 ---- */
.timeline-list {
  flex: 1;
  overflow-y: auto;
  padding: 8px 0;
}

.timeline-entry {
  display: flex;
  gap: 12px;
  padding: 12px 20px;
  cursor: pointer;
  transition: background 0.12s;
}

.timeline-entry:hover {
  background: var(--c-bg);
}

.timeline-entry.active {
  background: var(--c-primary-soft);
}

.timeline-dot-col {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 4px;
  flex-shrink: 0;
  width: 12px;
}

.timeline-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  flex-shrink: 0;
  border: 2px solid var(--c-surface);
}

.timeline-dot.pending {
  background: var(--c-amber);
  opacity: 0.5;
}

.timeline-dot.processing {
  background: var(--c-amber);
  animation: pulse-glow 1.5s ease-in-out infinite;
}

.timeline-dot.success,
.timeline-dot.completed {
  background: var(--c-emerald);
}

.timeline-dot.failed {
  background: var(--c-red);
}

.timeline-line {
  width: 1px;
  flex: 1;
  background: var(--c-border-light);
  margin-top: 4px;
  min-height: 12px;
}

.timeline-entry:last-child .timeline-line {
  display: none;
}

.timeline-content {
  flex: 1;
  min-width: 0;
}

.timeline-filename {
  display: block;
  font-size: 13px;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  color: var(--c-text);
}

.timeline-meta {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 3px;
  font-size: 11px;
  color: var(--c-text-muted);
}

.timeline-sep {
  opacity: 0.4;
}

/* ---- 迷你进度条 ---- */
.timeline-progress {
  margin-top: 8px;
}

.mini-gauge-track {
  height: 4px;
  background: var(--c-bg);
  border-radius: 2px;
  overflow: hidden;
}

.mini-gauge-fill {
  height: 100%;
  border-radius: 2px;
  background: linear-gradient(90deg, var(--c-amber), var(--c-rose));
  transition: width 0.6s ease;
}

/* ---- 时间线操作链接 ---- */
.timeline-actions {
  margin-top: 6px;
  display: flex;
  gap: 12px;
}

.btn-link {
  border: none;
  background: none;
  font-size: 11px;
  font-weight: 600;
  color: var(--c-primary);
  cursor: pointer;
  padding: 0;
  transition: opacity 0.15s;
}

.btn-link:hover {
  opacity: 0.7;
}

/* ---- 空状态 ---- */
.timeline-empty {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 48px 24px;
  text-align: center;
}

.empty-icon {
  width: 56px;
  height: 56px;
  color: var(--c-text-muted);
  margin-bottom: 12px;
}

.timeline-empty p {
  font-size: 13px;
  color: var(--c-text-secondary);
  font-weight: 500;
}

.empty-hint {
  font-size: 12px !important;
  color: var(--c-text-muted) !important;
  font-weight: 400 !important;
  margin-top: 4px;
}

/* ============================================================
   过渡动画
   ============================================================ */
.slide-up-enter-active,
.slide-up-leave-active {
  transition: all 0.3s ease;
}

.slide-up-enter-from,
.slide-up-leave-to {
  opacity: 0;
  transform: translateY(12px);
}

/* ============================================================
   滚动条
   ============================================================ */
.timeline-list::-webkit-scrollbar {
  width: 4px;
}

.timeline-list::-webkit-scrollbar-track {
  background: transparent;
}

.timeline-list::-webkit-scrollbar-thumb {
  background: var(--c-border);
  border-radius: 2px;
}

.timeline-list::-webkit-scrollbar-thumb:hover {
  background: var(--c-text-muted);
}
</style>
