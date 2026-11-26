# 数据契约冻结声明（polycythemia-vera-workbench）

- **冻结基准**：`schema/0001_initial.sql`
- **SHA-256**：`3ebad52598600d77eed929146208f33cc406dd1e7202c13c0635ae50bb94b64a`
- **迁移纪律**：只增不改，所有结构变更均以增量迁移文件追加；严禁出现 `diagnosis`、`risk_level`、`eligible` 等判读类列名。
