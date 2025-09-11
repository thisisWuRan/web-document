-- =====================================================
-- 知识库管理系统数据库设计
-- 基于PostgreSQL，采用规范化设计
-- 创建时间: 2024年
-- =====================================================

-- 1. 创建枚举类型
CREATE TYPE knowledge_file_type AS ENUM ('folder', 'document');
CREATE TYPE audit_status AS ENUM ('pending', 'approved', 'rejected');
CREATE TYPE knowledge_type AS ENUM ('file', 'chapter');

-- 2. 创建知识库文件表
CREATE TABLE knowledge_file (
    id BIGSERIAL PRIMARY KEY,
    type knowledge_file_type NOT NULL,
    name VARCHAR(255) NOT NULL,
    create_time TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    update_time TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    parent_id BIGINT DEFAULT 0,
    is_deleted BOOLEAN DEFAULT FALSE,
    audit_status audit_status DEFAULT 'pending',
    auditor_id INTEGER,
    is_all_manager BOOLEAN DEFAULT FALSE,
    link_id BIGINT,
    button_name VARCHAR(255),
    created_by INTEGER,
    updated_by INTEGER
);

-- 3. 创建知识库章节表
CREATE TABLE knowledge_chapter (
    id BIGSERIAL PRIMARY KEY,
    file_id BIGINT NOT NULL,
    heading VARCHAR(255) NOT NULL,
    parent_id BIGINT DEFAULT 0,
    sort INTEGER DEFAULT 0,
    content TEXT,
    blocks JSONB,
    is_deleted BOOLEAN DEFAULT FALSE,
    audit_status audit_status DEFAULT 'pending',
    doc_id VARCHAR(50),
    create_id INTEGER NOT NULL,
    create_time TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    update_time TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_by INTEGER
);

-- 4. 创建知识库变更记录表
CREATE TABLE knowledge_change_record (
    id BIGSERIAL PRIMARY KEY,
    knowledge_id BIGINT NOT NULL,
    submitter_id INTEGER NOT NULL,
    auditor_id INTEGER,
    submit_time TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    audit_time TIMESTAMP WITH TIME ZONE,
    history_parent_id BIGINT,
    new_parent_id BIGINT,
    history_content TEXT,
    new_content TEXT,
    history_heading VARCHAR(255),
    new_heading VARCHAR(255),
    history_blocks JSONB,
    new_blocks JSONB,
    audit_status audit_status DEFAULT 'pending',
    audit_type INTEGER,
    is_deleted BOOLEAN DEFAULT FALSE,
    knowledge_type knowledge_type NOT NULL,
    file_id BIGINT,
    created_time TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. 创建知识库文件角色权限表
CREATE TABLE knowledge_file_role (
    id BIGSERIAL PRIMARY KEY,
    file_id BIGINT NOT NULL,
    role_id INTEGER NOT NULL,
    created_time TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by INTEGER
);

-- 6. 创建文件用户权限表
CREATE TABLE knowledge_file_manager (
    id BIGSERIAL PRIMARY KEY,
    file_id BIGINT NOT NULL,
    manager_id INTEGER NOT NULL,
    created_time TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by INTEGER
);

-- 7. 创建角色知识库标签类型绑定表
CREATE TABLE knowledge_tag_role (
    id SERIAL PRIMARY KEY,
    role_id INTEGER NOT NULL,
    tag_type VARCHAR(255) NOT NULL,
    create_id INTEGER,
    update_id INTEGER,
    create_time TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    update_time TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- 外键约束
-- =====================================================

-- 知识库文件表外键
ALTER TABLE knowledge_file 
ADD CONSTRAINT fk_knowledge_file_parent_id 
FOREIGN KEY (parent_id) REFERENCES knowledge_file(id) ON DELETE SET NULL;

ALTER TABLE knowledge_file 
ADD CONSTRAINT fk_knowledge_file_auditor_id 
FOREIGN KEY (auditor_id) REFERENCES users(id) ON DELETE SET NULL;

ALTER TABLE knowledge_file 
ADD CONSTRAINT fk_knowledge_file_created_by 
FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL;

ALTER TABLE knowledge_file 
ADD CONSTRAINT fk_knowledge_file_updated_by 
FOREIGN KEY (updated_by) REFERENCES users(id) ON DELETE SET NULL;

-- 知识库章节表外键
ALTER TABLE knowledge_chapter 
ADD CONSTRAINT fk_knowledge_chapter_file_id 
FOREIGN KEY (file_id) REFERENCES knowledge_file(id) ON DELETE CASCADE;

ALTER TABLE knowledge_chapter 
ADD CONSTRAINT fk_knowledge_chapter_parent_id 
FOREIGN KEY (parent_id) REFERENCES knowledge_chapter(id) ON DELETE SET NULL;

ALTER TABLE knowledge_chapter 
ADD CONSTRAINT fk_knowledge_chapter_create_id 
FOREIGN KEY (create_id) REFERENCES users(id) ON DELETE RESTRICT;

ALTER TABLE knowledge_chapter 
ADD CONSTRAINT fk_knowledge_chapter_updated_by 
FOREIGN KEY (updated_by) REFERENCES users(id) ON DELETE SET NULL;

-- 知识库变更记录表外键
ALTER TABLE knowledge_change_record 
ADD CONSTRAINT fk_knowledge_change_record_knowledge_id 
FOREIGN KEY (knowledge_id) REFERENCES knowledge_file(id) ON DELETE CASCADE;

ALTER TABLE knowledge_change_record 
ADD CONSTRAINT fk_knowledge_change_record_submitter_id 
FOREIGN KEY (submitter_id) REFERENCES users(id) ON DELETE RESTRICT;

ALTER TABLE knowledge_change_record 
ADD CONSTRAINT fk_knowledge_change_record_auditor_id 
FOREIGN KEY (auditor_id) REFERENCES users(id) ON DELETE SET NULL;

ALTER TABLE knowledge_change_record 
ADD CONSTRAINT fk_knowledge_change_record_file_id 
FOREIGN KEY (file_id) REFERENCES knowledge_file(id) ON DELETE CASCADE;

-- 权限表外键
ALTER TABLE knowledge_file_role 
ADD CONSTRAINT fk_knowledge_file_role_file_id 
FOREIGN KEY (file_id) REFERENCES knowledge_file(id) ON DELETE CASCADE;

ALTER TABLE knowledge_file_role 
ADD CONSTRAINT fk_knowledge_file_role_role_id 
FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE;

ALTER TABLE knowledge_file_role 
ADD CONSTRAINT fk_knowledge_file_role_created_by 
FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL;

ALTER TABLE knowledge_file_manager 
ADD CONSTRAINT fk_knowledge_file_manager_file_id 
FOREIGN KEY (file_id) REFERENCES knowledge_file(id) ON DELETE CASCADE;

ALTER TABLE knowledge_file_manager 
ADD CONSTRAINT fk_knowledge_file_manager_manager_id 
FOREIGN KEY (manager_id) REFERENCES users(id) ON DELETE CASCADE;

ALTER TABLE knowledge_file_manager 
ADD CONSTRAINT fk_knowledge_file_manager_created_by 
FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL;

-- 标签角色表外键
ALTER TABLE knowledge_tag_role 
ADD CONSTRAINT fk_knowledge_tag_role_role_id 
FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE;

ALTER TABLE knowledge_tag_role 
ADD CONSTRAINT fk_knowledge_tag_role_create_id 
FOREIGN KEY (create_id) REFERENCES users(id) ON DELETE SET NULL;

ALTER TABLE knowledge_tag_role 
ADD CONSTRAINT fk_knowledge_tag_role_update_id 
FOREIGN KEY (update_id) REFERENCES users(id) ON DELETE SET NULL;

-- =====================================================
-- 检查约束
-- =====================================================

-- 知识库文件表检查约束
ALTER TABLE knowledge_file 
ADD CONSTRAINT chk_knowledge_file_name_not_empty 
CHECK (LENGTH(TRIM(name)) > 0);

ALTER TABLE knowledge_file 
ADD CONSTRAINT chk_knowledge_file_parent_not_self 
CHECK (id != parent_id);

-- 知识库章节表检查约束
ALTER TABLE knowledge_chapter 
ADD CONSTRAINT chk_knowledge_chapter_heading_not_empty 
CHECK (LENGTH(TRIM(heading)) > 0);

ALTER TABLE knowledge_chapter 
ADD CONSTRAINT chk_knowledge_chapter_sort_positive 
CHECK (sort >= 0);

ALTER TABLE knowledge_chapter 
ADD CONSTRAINT chk_knowledge_chapter_parent_not_self 
CHECK (id != parent_id);

-- 变更记录表检查约束
ALTER TABLE knowledge_change_record 
ADD CONSTRAINT chk_knowledge_change_record_submit_time 
CHECK (submit_time <= COALESCE(audit_time, CURRENT_TIMESTAMP));

-- =====================================================
-- 唯一约束
-- =====================================================

-- 知识库文件表唯一约束（使用部分索引实现条件唯一）
CREATE UNIQUE INDEX uk_knowledge_file_name_parent 
ON knowledge_file (name, parent_id) 
WHERE is_deleted = FALSE;

-- 知识库章节表唯一约束（使用部分索引实现条件唯一）
CREATE UNIQUE INDEX uk_knowledge_chapter_heading_parent 
ON knowledge_chapter (heading, parent_id) 
WHERE is_deleted = FALSE;

-- 权限表唯一约束
ALTER TABLE knowledge_file_role 
ADD CONSTRAINT uk_knowledge_file_role_file_role 
UNIQUE (file_id, role_id);

ALTER TABLE knowledge_file_manager 
ADD CONSTRAINT uk_knowledge_file_manager_file_manager 
UNIQUE (file_id, manager_id);

-- 标签角色表唯一约束
ALTER TABLE knowledge_tag_role 
ADD CONSTRAINT uk_knowledge_tag_role_role_tag 
UNIQUE (role_id, tag_type);

-- =====================================================
-- 索引
-- =====================================================

-- 知识库文件表索引
CREATE INDEX idx_knowledge_file_parent_id ON knowledge_file (parent_id);
CREATE INDEX idx_knowledge_file_type ON knowledge_file (type);
CREATE INDEX idx_knowledge_file_audit_status ON knowledge_file (audit_status);
CREATE INDEX idx_knowledge_file_is_deleted ON knowledge_file (is_deleted);
CREATE INDEX idx_knowledge_file_created_by ON knowledge_file (created_by);
CREATE INDEX idx_knowledge_file_create_time ON knowledge_file (create_time);
CREATE INDEX idx_knowledge_file_name_fts ON knowledge_file USING gin(to_tsvector('chinese', name));

-- 知识库章节表索引
CREATE INDEX idx_knowledge_chapter_file_id ON knowledge_chapter (file_id);
CREATE INDEX idx_knowledge_chapter_parent_id ON knowledge_chapter (parent_id);
CREATE INDEX idx_knowledge_chapter_audit_status ON knowledge_chapter (audit_status);
CREATE INDEX idx_knowledge_chapter_is_deleted ON knowledge_chapter (is_deleted);
CREATE INDEX idx_knowledge_chapter_create_id ON knowledge_chapter (create_id);
CREATE INDEX idx_knowledge_chapter_sort ON knowledge_chapter (sort);
CREATE INDEX idx_knowledge_chapter_heading_fts ON knowledge_chapter USING gin(to_tsvector('chinese', heading));
CREATE INDEX idx_knowledge_chapter_content_fts ON knowledge_chapter USING gin(to_tsvector('chinese', content));

-- 变更记录表索引
CREATE INDEX idx_knowledge_change_record_knowledge_id ON knowledge_change_record (knowledge_id);
CREATE INDEX idx_knowledge_change_record_submitter_id ON knowledge_change_record (submitter_id);
CREATE INDEX idx_knowledge_change_record_auditor_id ON knowledge_change_record (auditor_id);
CREATE INDEX idx_knowledge_change_record_audit_status ON knowledge_change_record (audit_status);
CREATE INDEX idx_knowledge_change_record_knowledge_type ON knowledge_change_record (knowledge_type);
CREATE INDEX idx_knowledge_change_record_file_id ON knowledge_change_record (file_id);
CREATE INDEX idx_knowledge_change_record_submit_time ON knowledge_change_record (submit_time);
CREATE INDEX idx_knowledge_change_record_created_time ON knowledge_change_record (created_time);

-- 权限表索引
CREATE INDEX idx_knowledge_file_role_file_id ON knowledge_file_role (file_id);
CREATE INDEX idx_knowledge_file_role_role_id ON knowledge_file_role (role_id);
CREATE INDEX idx_knowledge_file_manager_file_id ON knowledge_file_manager (file_id);
CREATE INDEX idx_knowledge_file_manager_manager_id ON knowledge_file_manager (manager_id);

-- 标签角色表索引
CREATE INDEX idx_knowledge_tag_role_role_id ON knowledge_tag_role (role_id);
CREATE INDEX idx_knowledge_tag_role_tag_type ON knowledge_tag_role (tag_type);

-- =====================================================
-- 触发器函数
-- =====================================================

-- 自动更新updated_at字段的触发器函数
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.update_time = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- 为所有表创建updated_at触发器
CREATE TRIGGER update_knowledge_file_updated_at 
    BEFORE UPDATE ON knowledge_file 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_knowledge_chapter_updated_at 
    BEFORE UPDATE ON knowledge_chapter 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_knowledge_tag_role_updated_at 
    BEFORE UPDATE ON knowledge_tag_role 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- 视图
-- =====================================================

-- 知识库文件树形结构视图
CREATE VIEW knowledge_file_tree AS
WITH RECURSIVE file_tree AS (
    SELECT 
        id,
        name,
        type,
        parent_id,
        create_time,
        update_time,
        audit_status,
        ARRAY[id] as path,
        0 as level,
        created_by
    FROM knowledge_file 
    WHERE parent_id = 0 AND is_deleted = FALSE
    
    UNION ALL
    
    SELECT 
        f.id,
        f.name,
        f.type,
        f.parent_id,
        f.create_time,
        f.update_time,
        f.audit_status,
        ft.path || f.id,
        ft.level + 1,
        f.created_by
    FROM knowledge_file f
    JOIN file_tree ft ON f.parent_id = ft.id
    WHERE f.is_deleted = FALSE
)
SELECT * FROM file_tree ORDER BY path;

-- 用户权限视图
CREATE VIEW user_knowledge_permissions AS
SELECT 
    u.id as user_id,
    u.email,
    f.id as file_id,
    f.name as file_name,
    f.type as file_type,
    CASE 
        WHEN f.is_all_manager = TRUE THEN 'all'
        WHEN fm.manager_id IS NOT NULL THEN 'manager'
        WHEN fr.role_id IS NOT NULL THEN 'role'
        ELSE 'none'
    END as permission_type
FROM users u
CROSS JOIN knowledge_file f
LEFT JOIN knowledge_file_manager fm ON f.id = fm.file_id AND u.id = fm.manager_id
LEFT JOIN knowledge_file_role fr ON f.id = fr.file_id
LEFT JOIN user_roles ur ON fr.role_id = ur.role_id AND u.id = ur.user_id
WHERE f.is_deleted = FALSE;

-- =====================================================
-- 存储过程
-- =====================================================

-- 权限检查存储过程
CREATE OR REPLACE FUNCTION check_knowledge_permission(
    p_user_id INTEGER,
    p_file_id BIGINT,
    p_permission_type VARCHAR(20)
) RETURNS BOOLEAN AS $$
DECLARE
    v_has_permission BOOLEAN := FALSE;
BEGIN
    SELECT EXISTS(
        SELECT 1 FROM user_knowledge_permissions
        WHERE user_id = p_user_id 
        AND file_id = p_file_id
        AND (permission_type = p_permission_type OR permission_type = 'all')
    ) INTO v_has_permission;
    
    RETURN v_has_permission;
END;
$$ LANGUAGE plpgsql;

-- 获取用户可访问的文件列表
CREATE OR REPLACE FUNCTION get_user_accessible_files(
    p_user_id INTEGER,
    p_file_type knowledge_file_type DEFAULT NULL
) RETURNS TABLE(
    file_id BIGINT,
    file_name VARCHAR(255),
    file_type knowledge_file_type,
    permission_type VARCHAR(20)
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        ukp.file_id,
        ukp.file_name,
        ukp.file_type,
        ukp.permission_type
    FROM user_knowledge_permissions ukp
    WHERE ukp.user_id = p_user_id
    AND (p_file_type IS NULL OR ukp.file_type = p_file_type)
    ORDER BY ukp.file_name;
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- 表注释
-- =====================================================

COMMENT ON TABLE knowledge_file IS '知识库文件夹/文件表';
COMMENT ON COLUMN knowledge_file.type IS '文件类型：folder-文件夹，document-在线文档';
COMMENT ON COLUMN knowledge_file.name IS '文件或者文件夹名称';
COMMENT ON COLUMN knowledge_file.parent_id IS '上级目录ID，0表示根目录';
COMMENT ON COLUMN knowledge_file.is_deleted IS '是否删除';
COMMENT ON COLUMN knowledge_file.audit_status IS '审核状态：pending-待审核，approved-审核通过，rejected-审核拒绝';
COMMENT ON COLUMN knowledge_file.auditor_id IS '指定的审核人ID';
COMMENT ON COLUMN knowledge_file.is_all_manager IS '是否全部用户可访问';
COMMENT ON COLUMN knowledge_file.link_id IS '知识空间关联表ID';
COMMENT ON COLUMN knowledge_file.button_name IS '按钮名称';

COMMENT ON TABLE knowledge_chapter IS '知识库的章节表';
COMMENT ON COLUMN knowledge_chapter.file_id IS '所属文件ID';
COMMENT ON COLUMN knowledge_chapter.heading IS '章节标题';
COMMENT ON COLUMN knowledge_chapter.parent_id IS '上级章节ID，0表示顶级章节';
COMMENT ON COLUMN knowledge_chapter.sort IS '排序号';
COMMENT ON COLUMN knowledge_chapter.content IS '章节内容';
COMMENT ON COLUMN knowledge_chapter.blocks IS '编辑器块数据，JSON格式';
COMMENT ON COLUMN knowledge_chapter.audit_status IS '审核状态：pending-待审核，approved-审核通过，rejected-审核拒绝';
COMMENT ON COLUMN knowledge_chapter.doc_id IS '向量库文档ID';
COMMENT ON COLUMN knowledge_chapter.create_id IS '创建人ID';

COMMENT ON TABLE knowledge_change_record IS '文件章节变更记录表';
COMMENT ON COLUMN knowledge_change_record.knowledge_id IS '文件夹或者章节ID';
COMMENT ON COLUMN knowledge_change_record.submitter_id IS '提交人ID';
COMMENT ON COLUMN knowledge_change_record.auditor_id IS '审核人ID';
COMMENT ON COLUMN knowledge_change_record.submit_time IS '提交时间';
COMMENT ON COLUMN knowledge_change_record.audit_time IS '审核时间';
COMMENT ON COLUMN knowledge_change_record.history_parent_id IS '历史的上级目录ID（用于移动文件夹）';
COMMENT ON COLUMN knowledge_change_record.new_parent_id IS '新的上级目录ID（用于移动文件夹）';
COMMENT ON COLUMN knowledge_change_record.history_content IS '历史内容';
COMMENT ON COLUMN knowledge_change_record.new_content IS '新内容';
COMMENT ON COLUMN knowledge_change_record.history_heading IS '历史标题';
COMMENT ON COLUMN knowledge_change_record.new_heading IS '新标题';
COMMENT ON COLUMN knowledge_change_record.history_blocks IS '历史编辑器块数据';
COMMENT ON COLUMN knowledge_change_record.new_blocks IS '新编辑器块数据';
COMMENT ON COLUMN knowledge_change_record.audit_status IS '审核状态：pending-待审核，approved-审核通过，rejected-审核拒绝';
COMMENT ON COLUMN knowledge_change_record.audit_type IS '审核类型，以代码中的枚举为准';
COMMENT ON COLUMN knowledge_change_record.knowledge_type IS '待审核知识库类型：file-文件/文件夹，chapter-章节';
COMMENT ON COLUMN knowledge_change_record.file_id IS '文档ID';

COMMENT ON TABLE knowledge_file_role IS '知识空间文件角色权限表';
COMMENT ON COLUMN knowledge_file_role.file_id IS '文件ID';
COMMENT ON COLUMN knowledge_file_role.role_id IS '角色ID';

COMMENT ON TABLE knowledge_file_manager IS '文件-用户权限表';
COMMENT ON COLUMN knowledge_file_manager.file_id IS '文件ID';
COMMENT ON COLUMN knowledge_file_manager.manager_id IS '用户ID';

COMMENT ON TABLE knowledge_tag_role IS '角色和知识库标签类型绑定表';
COMMENT ON COLUMN knowledge_tag_role.role_id IS '角色ID';
COMMENT ON COLUMN knowledge_tag_role.tag_type IS '标签类型';
COMMENT ON COLUMN knowledge_tag_role.create_id IS '创建人ID';
COMMENT ON COLUMN knowledge_tag_role.update_id IS '更新人ID';

-- =====================================================
-- 完成
-- =====================================================
SELECT '知识库管理系统数据库初始化完成！' as message;
