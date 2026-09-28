# SQLite → Supabase 迁移

V38 的云端采用 Supabase 全套云端服务：

```text
GitHub Pages
    ↓
Supabase Edge Function
    ↓
Supabase Postgres + Storage
```

## 数据结构

```text
supabase/migrations/20260917000000_init.sql
```

包含：

- site_config
- categories
- subcategories
- periods
- works
- work_images
- admins
- operation_logs
- sessions
- Storage bucket：art-images

## 旧数据

原 V35 的：

```text
migration/art.sql
```

已经整理成：

```text
supabase/seed.sql
```

第一次部署数据库结构后，再将 `supabase/seed.sql` 导入 Supabase。

## 图片

旧的演示图片：

```text
frontend/img/details/
```

继续由 GitHub Pages 提供，不需要迁移。

旧的本地 `uploads/` 如果以后需要迁移到云端，应上传到 Supabase Storage 的 `art-images` bucket，并把数据库里的路径改为：

```text
sb/works/xxxx.webp
sb/site/xxxx.webp
```

Edge Function 会把 `sb/` 路径转换成 Supabase Storage public URL。
