# Supabase 保活

本项目的云端架构是 GitHub Pages → Supabase Edge Function `api` → Postgres。

## 为什么调用 `/api/site`

数据库迁移中实际存在的站点配置表是 `public.site_config`。Edge Function 的
`GET /api/site` 会执行：

```text
supabase.from('site_config').select('*').eq('id',1).maybeSingle()
```

Edge Function 内部使用服务端密钥，因此 GitHub Actions **不需要保存 service-role key**，
也不需要直接开放 Postgres 表的匿名读取权限。

## GitHub Secret

在 GitHub 仓库：Settings → Secrets and variables → Actions → New repository secret

添加：

```text
Name: SUPABASE_URL
Value: https://你的项目ID.supabase.co
```

也可以填现有 Edge Function 基础地址：

```text
https://你的项目ID.supabase.co/functions/v1
```

## 自动执行

`.github/workflows/supabase-keepalive.yml` 每天北京时间 03:00 执行一次，也可以在
Actions 页面手动执行 `workflow_dispatch`。

## 注意

GitHub Actions 的定时任务由 GitHub 调度，实际执行时间可能出现延迟；不要把它当作精确
到分钟的任务调度器。
