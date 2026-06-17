<template>
  <div id="app">
    <el-container class="app-shell">
      <el-header class="app-header" height="56px">
        <div class="header-inner">
          <div class="brand">
            <svg class="brand-mark" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
              <path d="M9 3h6v6l-3 3-3-3V3z" stroke-linejoin="round"/>
              <path d="M3 13h18v8H3z" rx="2" stroke-linejoin="round"/>
              <path d="M12 13v8" opacity="0.4"/>
              <path d="M7 17h2M15 17h2" stroke-linecap="round" opacity="0.5"/>
            </svg>
            <span class="brand-name">MedAudit</span>
          </div>
          <span class="header-tag">AI</span>
        </div>
      </el-header>
      <el-main class="app-main">
        <router-view />
      </el-main>
    </el-container>
  </div>
</template>

<script setup lang="ts">
</script>

<style scoped>
.app-shell {
  min-height: 100vh;
}

.app-header {
  background: #ffffff;
  border-bottom: 1px solid #e2e6ec;
  padding: 0 24px;
  display: flex;
  align-items: center;
}

.header-inner {
  display: flex;
  align-items: center;
  gap: 8px;
  max-width: 1200px;
  width: 100%;
  margin: 0 auto;
}

.brand {
  display: flex;
  align-items: center;
  gap: 8px;
}

.brand-mark {
  width: 22px;
  height: 22px;
  color: #4f46e5;
}

.brand-name {
  font-size: 16px;
  font-weight: 700;
  color: #1a1f2e;
  letter-spacing: -0.01em;
}

.header-tag {
  font-size: 10px;
  font-weight: 700;
  color: #4f46e5;
  background: #eef2ff;
  padding: 2px 6px;
  border-radius: 4px;
  letter-spacing: 0.04em;
}

.app-main {
  background: #f8f9fb;
  min-height: calc(100vh - 56px);
  padding: 24px;
}
</style>
