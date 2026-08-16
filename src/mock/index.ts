import type {
  User, Organization, UserGroup, Role, AIUser, AuditLog,
  KnowledgeBase, Category, ChunkTemplate, Document, SearchResult,
  Share, ShareAccessLog, HandoverTask, ModelProvider,
  PersonalStat, RecentDoc, FavoriteDoc,
  KnowledgeGraphData, GraphEntity, GraphRelation, GraphBuildTask,
} from '../types';

// ============ 用户数据 ============
export const currentUser: User = {
  id: 'u001',
  username: 'admin',
  realName: '张三',
  email: 'zhangsan@company.com',
  phone: '13800138000',
  employeeId: 'EMP001',
  orgId: 'org-rd',
  orgName: '研发中心 > 前端组',
  roles: ['系统管理员', '知识编辑'],
  userGroups: ['研发文档编辑组'],
  status: 'active',
  createdAt: '2026-01-01',
  lastLoginAt: '2026-08-15 09:00',
};

export const users: User[] = [
  { id: 'u001', username: 'zhangsan', realName: '张三', email: 'z@x.com', phone: '138****0001', employeeId: 'EMP001', orgId: 'org-fe', orgName: '研发中心 > 前端组', roles: ['系统管理员', '知识编辑'], userGroups: ['研发文档编辑组'], status: 'active', createdAt: '2026-01-01', lastLoginAt: '2026-08-15 09:00' },
  { id: 'u002', username: 'lisi', realName: '李四', email: 'l@x.com', phone: '138****0002', employeeId: 'EMP002', orgId: 'org-law', orgName: '法务部', roles: ['知识查看'], userGroups: ['法规审核组'], status: 'active', createdAt: '2026-01-05', lastLoginAt: '2026-08-14 16:00' },
  { id: 'u003', username: 'wangwu', realName: '王五', email: 'w@x.com', phone: '138****0003', employeeId: 'EMP003', orgId: 'org-prod', orgName: '生产中心 > 设计组', roles: ['管理员'], userGroups: [], status: 'disabled', createdAt: '2025-11-01', lastLoginAt: '2026-07-01 10:00' },
  { id: 'u004', username: 'zhaoliu', realName: '赵六', email: 'zl@x.com', phone: '138****0004', employeeId: 'EMP004', orgId: 'org-law', orgName: '法务部', roles: ['法规审核员'], userGroups: ['法规审核组'], status: 'active', createdAt: '2026-02-01', lastLoginAt: '2026-08-15 08:30' },
  { id: 'u005', username: 'sunqi', realName: '孙七', email: 'sq@x.com', phone: '138****0005', employeeId: 'EMP005', orgId: 'org-be', orgName: '研发中心 > 后端组', roles: ['知识编辑'], userGroups: ['研发文档编辑组'], status: 'active', createdAt: '2026-03-01', lastLoginAt: '2026-08-13 14:00' },
];

// ============ 组织架构 ============
export const organizations: Organization[] = [
  {
    id: 'org-root', name: '集团总部', code: 'ROOT', parentId: null, leader: '董事长', memberCount: 500,
    children: [
      {
        id: 'org-rd', name: '研发中心', code: 'RD', parentId: 'org-root', leader: '张三', memberCount: 120,
        children: [
          { id: 'org-fe', name: '前端组', code: 'RD-FE', parentId: 'org-rd', leader: '张三', memberCount: 25 },
          { id: 'org-be', name: '后端组', code: 'RD-BE', parentId: 'org-rd', leader: '孙七', memberCount: 60 },
          { id: 'org-algo', name: '算法组', code: 'RD-AL', parentId: 'org-rd', leader: '周八', memberCount: 35 },
        ],
      },
      {
        id: 'org-prod', name: '生产中心', code: 'PROD', parentId: 'org-root', leader: '王五', memberCount: 200,
        children: [
          { id: 'org-design', name: '设计组', code: 'PROD-DS', parentId: 'org-prod', leader: '吴九', memberCount: 40 },
          { id: 'org-craft', name: '工艺组', code: 'PROD-CR', parentId: 'org-prod', leader: '郑十', memberCount: 60 },
        ],
      },
      { id: 'org-law', name: '法务部', code: 'LAW', parentId: 'org-root', leader: '李四', memberCount: 15 },
      { id: 'org-admin', name: '行政部', code: 'ADMIN', parentId: 'org-root', leader: '王芳', memberCount: 10 },
    ],
  },
];

// ============ 用户组 ============
export const userGroups: UserGroup[] = [
  {
    id: 'ug001', name: '研发文档编辑组', memberCount: 12, roles: ['知识编辑'], description: '研发文档维护',
    members: [
      { id: 'u001', name: '张三', type: 'user', joinedAt: '2026-01', remark: '前端组负责人' },
      { id: 'ai001', name: 'Code-Review', type: 'agent', joinedAt: '2026-02', remark: '代码审查Agent' },
      { id: 'ai002', name: 'doc-search-mcp', type: 'mcp', joinedAt: '2026-03', remark: '文档检索MCP' },
    ],
  },
  { id: 'ug002', name: '法规审核组', memberCount: 5, roles: ['审核+发布'], description: '法规文档审核' },
  { id: 'ug003', name: '外部AI服务', memberCount: 3, roles: ['只读检索'], description: 'MCP服务调用组' },
];

// ============ 角色 ============
export const roles: Role[] = [
  { id: 'r001', name: '系统管理员', type: 'system', permissionCount: 0, userCount: 3, description: '拥有全部权限' },
  { id: 'r002', name: '知识管理员', type: 'system', permissionCount: 28, userCount: 8, description: '管理知识库配置' },
  { id: 'r003', name: '知识编辑', type: 'system', permissionCount: 15, userCount: 45, description: '可编辑指定知识库' },
  { id: 'r004', name: '知识查看', type: 'system', permissionCount: 6, userCount: 120, description: '只读权限' },
  { id: 'r005', name: '法规审核员', type: 'custom', permissionCount: 18, userCount: 5, description: '负责法律法规文档的审核与发布' },
  { id: 'r006', name: 'AI检索服务', type: 'custom', permissionCount: 4, userCount: 6, description: '供AI使用者调用的检索权限' },
];

// ============ AI使用者 ============
export const aiUsers: AIUser[] = [
  { id: 'ai001', name: 'Code-Review', type: 'agent', description: '代码审查AI助手', roleId: 'r004', roleName: '知识查看', apiKey: 'sk-***001', status: 'active', authMethod: 'oauth2', accessibleKbs: ['研发过程文档库', '代码规范库'], accessLimits: { apiRestriction: true, allowedApis: ['知识检索', '文档读取'], timeRestriction: true, timeRange: ['09:00', '18:00'], qpsLimit: 100, allowDownload: false }, createdAt: '2026-02-01' },
  { id: 'ai002', name: 'doc-search-mcp', type: 'mcp', description: '文档检索MCP服务', roleId: 'r006', roleName: 'AI检索服务', apiKey: 'sk-***002', status: 'active', authMethod: 'api_key', accessibleKbs: ['研发过程文档库'], accessLimits: { apiRestriction: true, allowedApis: ['知识检索'], timeRestriction: false, allowDownload: false }, createdAt: '2026-03-01' },
  { id: 'ai003', name: 'law-qa-skill', type: 'skill', description: '法规问答技能', roleId: 'r005', roleName: '法规审核员', apiKey: 'sk-***003', status: 'disabled', authMethod: 'api_key', accessibleKbs: ['法律法规库'], accessLimits: { apiRestriction: true, allowedApis: ['知识检索', '文档读取'], timeRestriction: false, allowDownload: false }, createdAt: '2026-04-01' },
  { id: 'ai004', name: 'prod-doc-agent', type: 'agent', description: '生产文档AI助手', roleId: 'r003', roleName: '知识编辑', apiKey: 'sk-***004', status: 'active', authMethod: 'oauth2', accessibleKbs: ['生产设计文档库'], accessLimits: { apiRestriction: true, allowedApis: ['知识检索', '文档读取'], timeRestriction: true, timeRange: ['08:00', '20:00'], qpsLimit: 200, allowDownload: true }, createdAt: '2026-05-01' },
];

// ============ 审计日志 ============
export const auditLogs: AuditLog[] = [
  { id: 'a001', timestamp: '2026-08-15 14:32:01', operator: '张三', operatorType: 'user', action: '上传文档', resource: '文档', resourceId: 'd001', result: 'success', detail: '上传 技术方案.pdf 到 研发过程文档库', ip: '10.0.1.32' },
  { id: 'a002', timestamp: '2026-08-15 14:20:15', operator: 'Code-Review', operatorType: 'agent', action: 'API检索', resource: '知识库', resourceId: 'kb001', result: 'success', detail: '检索关键词: React Hooks', ip: '10.0.4.11' },
  { id: 'a003', timestamp: '2026-08-15 13:45:00', operator: '李四', operatorType: 'user', action: '创建分享', resource: '文档', resourceId: 'd003', result: 'success', detail: '分享 React Hooks使用指南 (链接分享)', ip: '10.0.2.15' },
  { id: 'a004', timestamp: '2026-08-15 12:10:33', operator: 'doc-search-mcp', operatorType: 'mcp', action: 'API检索', resource: '知识库', resourceId: 'kb001', result: 'fail', detail: '权限不足: 无权访问该知识库', ip: '10.0.4.12' },
  { id: 'a005', timestamp: '2026-08-15 10:00:00', operator: '张三', operatorType: 'user', action: '修改权限', resource: '角色', resourceId: 'r005', result: 'success', detail: '修改法规审核员权限配置', ip: '10.0.1.32' },
  { id: 'a006', timestamp: '2026-08-14 16:30:00', operator: '张三', operatorType: 'user', action: '创建知识库', resource: '知识库', resourceId: 'kb004', result: 'success', detail: '创建知识库: 组件设计文档库', ip: '10.0.1.32' },
  { id: 'a007', timestamp: '2026-08-14 09:15:00', operator: '王五', operatorType: 'user', action: '禁用用户', resource: '用户', resourceId: 'u003', result: 'success', detail: '禁用用户: 王五', ip: '10.0.3.20' },
];

// ============ 知识库 ============
export const knowledgeBases: KnowledgeBase[] = [
  { id: 'kb001', name: '研发过程文档库', description: '存储研发过程中的设计文档、技术方案、评审记录等', icon: '📄', category: 'cat-rd', categoryName: '研发文档', docCount: 156, chunkCount: 3420, embeddingModel: 'BAAI/bge-large-zh-v1.5', chunkTemplate: '通用方法', visibility: 'controlled', creator: '张三', createdAt: '2026-01-10', updatedAt: '2小时前', status: 'active', tags: ['研发', '前端', '后端'] },
  { id: 'kb002', name: '生产设计文档库', description: '生产设计相关文档', icon: '🔧', category: 'cat-prod', categoryName: '生产文档', docCount: 89, chunkCount: 1820, embeddingModel: 'BAAI/bge-large-zh-v1.5', chunkTemplate: '手册', visibility: 'controlled', creator: '王五', createdAt: '2026-01-15', updatedAt: '昨天', status: 'active', tags: ['生产', '设计'] },
  { id: 'kb003', name: '法律法规库', description: '国家法律法规、行业标准文档', icon: '⚖️', category: 'cat-law', categoryName: '法规文档', docCount: 234, chunkCount: 5680, embeddingModel: 'BAAI/bge-large-zh-v1.5', chunkTemplate: '法律法规', visibility: 'public', creator: '李四', createdAt: '2026-01-20', updatedAt: '3天前', status: 'active', tags: ['法规', '合规'] },
  { id: 'kb004', name: '技术规范库', description: '技术规范与标准文档', icon: '📋', category: 'cat-rd', categoryName: '研发文档', docCount: 67, chunkCount: 1240, embeddingModel: 'text-embedding-3-large', chunkTemplate: '通用方法', visibility: 'controlled', creator: '张三', createdAt: '2026-02-01', updatedAt: '1周前', status: 'active', tags: ['规范', '标准'] },
  { id: 'kb005', name: '组件设计文档库', description: '组件设计文档', icon: '🏗️', category: 'cat-rd', categoryName: '研发文档', docCount: 28, chunkCount: 560, embeddingModel: 'BAAI/bge-large-zh-v1.5', chunkTemplate: '通用方法', visibility: 'private', creator: '张三', createdAt: '2026-03-01', updatedAt: '5天前', status: 'active', tags: ['组件', '设计'] },
  { id: 'kb006', name: '前端规范库', description: '前端开发规范文档', icon: '📘', category: 'cat-rd', categoryName: '研发文档', docCount: 45, chunkCount: 890, embeddingModel: 'BAAI/bge-large-zh-v1.5', chunkTemplate: '通用方法', visibility: 'controlled', creator: '张三', createdAt: '2026-02-15', updatedAt: '4天前', status: 'active', tags: ['前端', '规范'] },
];

// ============ 分类 ============
export const categories: Category[] = [
  {
    id: 'cat-root', name: '全部分类', parentId: null,
    children: [
      {
        id: 'cat-rd', name: '研发文档', parentId: 'cat-root', kbCount: 3, docCount: 296,
        children: [
          { id: 'cat-fe', name: '前端技术', parentId: 'cat-rd', kbCount: 3, docCount: 156, children: [
            { id: 'cat-react', name: 'React', parentId: 'cat-fe', docCount: 45 },
            { id: 'cat-vue', name: 'Vue', parentId: 'cat-fe', docCount: 30 },
            { id: 'cat-angular', name: 'Angular', parentId: 'cat-fe', docCount: 15 },
          ]},
          { id: 'cat-be', name: '后端技术', parentId: 'cat-rd', docCount: 80 },
          { id: 'cat-algo', name: '算法技术', parentId: 'cat-rd', docCount: 60 },
        ],
      },
      {
        id: 'cat-prod', name: '生产文档', parentId: 'cat-root', kbCount: 1, docCount: 89,
        children: [
          { id: 'cat-design', name: '设计文档', parentId: 'cat-prod', docCount: 50 },
          { id: 'cat-craft', name: '工艺文档', parentId: 'cat-prod', docCount: 39 },
        ],
      },
      {
        id: 'cat-law', name: '法规文档', parentId: 'cat-root', kbCount: 1, docCount: 234,
        children: [
          { id: 'cat-national', name: '国家法规', parentId: 'cat-law', docCount: 150 },
          { id: 'cat-industry', name: '行业标准', parentId: 'cat-law', docCount: 84 },
        ],
      },
      { id: 'cat-training', name: '培训资料', parentId: 'cat-root', docCount: 30 },
    ],
  },
];

// ============ 切块模板 ============
export const chunkTemplates: ChunkTemplate[] = [
  { id: 'ct001', name: '通用方法', type: 'preset', icon: '📄', description: '按预设Token数连续切块，保持语义完整性', applicableFormats: ['MD', 'DOCX', 'XLSX', 'PDF', 'TXT', 'JPEG', 'PNG', 'CSV', 'JSON', 'EML', 'HTML'], config: { chunkTokenNum: 512, delimiter: ['\\n'], layoutRecognize: 'DeepDOC', autoKeywords: false, autoQuestions: false, raptor: false, knowledgeGraph: false } },
  { id: 'ct002', name: '法律法规', type: 'preset', icon: '⚖️', description: '按条款层级切块，自动去除目录', applicableFormats: ['DOCX', 'PDF', 'TXT'], config: { chunkTokenNum: 512, delimiter: ['\\n'], layoutRecognize: 'DeepDOC', autoKeywords: true, keywordCount: 3, autoQuestions: false, raptor: false, knowledgeGraph: false } },
  { id: 'ct003', name: '书籍', type: 'preset', icon: '📖', description: '按章节切块', applicableFormats: ['DOCX', 'PDF', 'TXT', 'HTML'], config: { chunkTokenNum: 512, delimiter: ['\\n'], layoutRecognize: 'DeepDOC', autoKeywords: false, autoQuestions: false, raptor: false, knowledgeGraph: false } },
  { id: 'ct004', name: 'Q&A问答', type: 'preset', icon: '❓', description: '每对Q&A为一个分块，自动识别Q/A列', applicableFormats: ['XLSX', 'XLS', 'CSV', 'TXT'], config: { chunkTokenNum: 256, delimiter: ['\\n'], layoutRecognize: 'DeepDOC', autoKeywords: false, autoQuestions: false, raptor: false, knowledgeGraph: false } },
  { id: 'ct005', name: '手册', type: 'preset', icon: '📋', description: '按章节层级切块', applicableFormats: ['PDF'], config: { chunkTokenNum: 512, delimiter: ['\\n'], layoutRecognize: 'DeepDOC', autoKeywords: false, autoQuestions: false, raptor: false, knowledgeGraph: false } },
  { id: 'ct006', name: '论文', type: 'preset', icon: '🎓', description: '按结构(摘要/方法/结论)切块', applicableFormats: ['PDF'], config: { chunkTokenNum: 512, delimiter: ['\\n'], layoutRecognize: 'DeepDOC', autoKeywords: true, keywordCount: 5, autoQuestions: true, questionCount: 3, raptor: false, knowledgeGraph: false } },
  { id: 'ct007', name: '表格', type: 'preset', icon: '📊', description: '按行或Sheet切块', applicableFormats: ['XLSX', 'CSV'], config: { chunkTokenNum: 512, delimiter: ['\\n'], layoutRecognize: 'DeepDOC', autoKeywords: false, autoQuestions: false, raptor: false, knowledgeGraph: false, html4excel: true } },
  { id: 'ct008', name: '图片', type: 'preset', icon: '🖼️', description: '图片OCR + 图像理解', applicableFormats: ['JPEG', 'JPG', 'PNG', 'TIF', 'GIF'], config: { chunkTokenNum: 256, delimiter: [], layoutRecognize: 'DeepDOC', autoKeywords: false, autoQuestions: false, raptor: false, knowledgeGraph: false, visionModel: 'Qwen2-VL-72B' } },
  { id: 'ct009', name: 'PPT演示', type: 'preset', icon: '📑', description: '每页一个分块，自动生成缩略图', applicableFormats: ['PPT', 'PPTX'], config: { chunkTokenNum: 512, delimiter: ['\\n'], layoutRecognize: 'DeepDOC', autoKeywords: false, autoQuestions: false, raptor: false, knowledgeGraph: false } },
  { id: 'ct010', name: '简历', type: 'preset', icon: '🎯', description: '按结构化字段切块，自动提取姓名/学历/经历等', applicableFormats: ['PDF', 'DOCX', 'TXT'], config: { chunkTokenNum: 384, delimiter: ['\\n'], layoutRecognize: 'DeepDOC', autoKeywords: true, keywordCount: 5, autoQuestions: false, raptor: false, knowledgeGraph: false } },
  { id: 'ct011', name: '知识图谱', type: 'preset', icon: '🧩', description: '构建文档知识图谱，实体/关系抽取', applicableFormats: ['DOCX', 'EXCEL', 'PPT', 'IMAGE', 'PDF', 'TXT', 'MD', 'JSON', 'EML'], config: { chunkTokenNum: 512, delimiter: ['\\n'], layoutRecognize: 'DeepDOC', autoKeywords: true, keywordCount: 5, autoQuestions: true, questionCount: 3, raptor: true, knowledgeGraph: true } },
  { id: 'ct012', name: 'React技术文档模板', type: 'custom', basedOn: '通用方法', icon: '📄', description: '针对React技术文档优化的切块模板', applicableFormats: ['MD', 'DOCX'], usageCount: 23, config: { chunkTokenNum: 384, delimiter: ['\\n```'], layoutRecognize: 'DeepDOC', autoKeywords: true, keywordCount: 5, autoQuestions: true, questionCount: 3, raptor: false, knowledgeGraph: true } },
  { id: 'ct013', name: '法规条款精切模板', type: 'custom', basedOn: '法律法规', icon: '⚖️', description: '法规条款精细切块', applicableFormats: ['PDF', 'DOCX'], usageCount: 8, config: { chunkTokenNum: 256, delimiter: ['\\n'], layoutRecognize: 'DeepDOC', autoKeywords: true, keywordCount: 3, autoQuestions: false, raptor: false, knowledgeGraph: false } },
];

// ============ 文档 ============
export const documents: Document[] = [
  { id: 'd001', name: '技术方案.pdf', kbId: 'kb001', kbName: '研发过程文档库', category: '前端技术 > React', size: 2.3 * 1024 * 1024, format: 'PDF', chunkCount: 24, status: 'ready', uploader: '张三', uploadedAt: '2026-08-10', tags: ['React', '架构'], canEdit: true, canDelete: true, canDownload: true },
  { id: 'd002', name: '评审记录.docx', kbId: 'kb001', kbName: '研发过程文档库', category: '前端技术 > React', size: 856 * 1024, format: 'DOCX', chunkCount: 18, status: 'ready', uploader: '张三', uploadedAt: '2026-08-08', tags: ['评审'], canEdit: true, canDelete: true, canDownload: true },
  { id: 'd003', name: 'React Hooks使用指南.pdf', kbId: 'kb001', kbName: '研发过程文档库', category: '前端技术 > React', size: 2.3 * 1024 * 1024, format: 'PDF', chunkCount: 24, status: 'ready', uploader: '张三', uploadedAt: '2026-08-10', tags: ['React', 'Hooks'], canEdit: true, canDelete: true, canDownload: true },
  { id: 'd004', name: '架构图.png', kbId: 'kb001', kbName: '研发过程文档库', category: '前端技术', size: 1.2 * 1024 * 1024, format: 'PNG', chunkCount: 1, status: 'ready', uploader: '张三', uploadedAt: '2026-08-09', tags: ['架构图'], canEdit: true, canDelete: true, canDownload: true },
  { id: 'd005', name: '演示视频.mp4', kbId: 'kb001', kbName: '研发过程文档库', category: '前端技术', size: 45 * 1024 * 1024, format: 'MP4', chunkCount: 8, status: 'parsing', progress: 35, uploader: '张三', uploadedAt: '2026-08-15', tags: ['视频'], canEdit: true, canDelete: true, canDownload: false },
  { id: 'd006', name: 'React开发规范.docx', kbId: 'kb001', kbName: '研发过程文档库', category: '前端技术 > React', size: 856 * 1024, format: 'DOCX', chunkCount: 15, status: 'ready', uploader: '李四', uploadedAt: '2026-07-15', tags: ['React', '规范'], canEdit: false, canDelete: false, canDownload: true },
  { id: 'd007', name: '数据安全法解读.pdf', kbId: 'kb003', kbName: '法律法规库', category: '国家法规', size: 1.5 * 1024 * 1024, format: 'PDF', chunkCount: 20, status: 'ready', uploader: '李四', uploadedAt: '2026-08-01', tags: ['数据安全', '法规'], canEdit: false, canDelete: false, canDownload: true },
  { id: 'd008', name: '2026Q1技术评审汇总.xlsx', kbId: 'kb001', kbName: '研发过程文档库', category: '前端技术', size: 2.1 * 1024 * 1024, format: 'XLSX', chunkCount: 12, status: 'ready', uploader: '张三', uploadedAt: '2026-04-01', tags: ['评审', '汇总'], canEdit: true, canDelete: true, canDownload: true },
];

// ============ 搜索结果 ============
export const searchResults: SearchResult[] = [
  { id: 's001', docName: 'React Hooks使用指南', kbName: '研发过程文档库', category: '前端技术 > React', content: 'React Hooks是React 16.8引入的特性，允许在函数组件中使用状态和生命周期等特性。常用Hooks包括useState、useEffect、useContext...', score: 0.96, chunkIndex: 1, author: '张三', createdAt: '2026-08-10', format: 'PDF', size: '2.3MB', canDownload: true },
  { id: 's002', docName: 'React开发规范', kbName: '研发过程文档库', category: '前端技术 > React', content: '第3章 React Hooks使用规范...useState用于状态管理, useEffect用于副作用...', score: 0.89, chunkIndex: 7, author: '李四', createdAt: '2026-07-15', format: 'DOCX', size: '856KB', canDownload: true },
  { id: 's003', docName: '技术方案.pdf', kbName: '研发过程文档库', category: '前端技术 > React', content: '...useEffect Hook让你可以在函数组件中执行副作用操作。最佳实践包括: 1. 正确设置依赖...', score: 0.85, chunkIndex: 3, author: '张三', createdAt: '2026-08-10', format: 'PDF', size: '2.3MB', canDownload: true },
];

// ============ 分享 ============
export const shares: Share[] = [
  { id: 'sh001', contentName: 'React Hooks使用指南', contentType: 'document', shareMethod: 'link', receiver: '通用链接', accessCount: 12, status: 'active', createdAt: '2026-08-10', expireAt: '2026-08-22 23:59', shareUrl: 'https://kb.company.com/s/x7K9mP2wQ', password: 'Ab3Kx9', permissions: ['在线查看'], maxAccess: 100 },
  { id: 'sh002', contentName: '架构设计文档', contentType: 'document', shareMethod: 'specified', receiver: '研发文档组', receiverCount: 8, accessCount: 5, status: 'active', createdAt: '2026-07-20', permissions: ['在线查看', '下载'] },
  { id: 'sh003', contentName: 'API安全规范', contentType: 'document', shareMethod: 'public', receiver: '知识广场', accessCount: 0, status: 'pending', createdAt: '2026-08-14', permissions: ['在线查看'] },
  { id: 'sh004', contentName: '代码审查规范', contentType: 'document', shareMethod: 'link', receiver: '通用链接', accessCount: 50, status: 'expired', createdAt: '2026-07-01', expireAt: '2026-07-31 23:59', shareUrl: 'https://kb.company.com/s/p3R8mN1wQ', permissions: ['在线查看'], maxAccess: 100 },
  { id: 'sh005', contentName: '微前端方案', contentType: 'document', shareMethod: 'specified', receiver: '李四', accessCount: 3, status: 'cancelled', createdAt: '2026-06-15', permissions: ['在线查看', '下载'] },
];

export const shareAccessLogs: ShareAccessLog[] = [
  { id: 'al001', accessTime: '08-15 14:32', visitor: '张三', accessMethod: '站内', ip: '10.0.1.32', operations: ['查看', '下载'] },
  { id: 'al002', accessTime: '08-15 10:15', visitor: '李四', accessMethod: '链接', ip: '10.0.2.15', operations: ['查看'] },
  { id: 'al003', accessTime: '08-14 16:20', visitor: '匿名用户', accessMethod: '链接+密码', ip: '10.0.3.88', operations: ['查看'] },
  { id: 'al004', accessTime: '08-14 09:10', visitor: 'Code-Review', accessMethod: 'API调用', ip: '10.0.4.11', operations: ['检索'] },
  { id: 'al005', accessTime: '08-13 15:00', visitor: '王五', accessMethod: '站内', ip: '10.0.3.20', operations: ['查看'] },
];

// ============ 交接任务 ============
export const handoverTasks: HandoverTask[] = [
  {
    id: 'h001', taskNo: '#2026-003', fromUser: '王五', fromOrg: '研发中心 > 前端组', toUser: '未指定', reason: '员工离职', expectedDate: '2026-08-20', deadline: '2026-08-19', status: 'pending', priority: 'high', initiator: 'HR-张主任',
    assets: {
      knowledgeBases: [{ id: 'kb001', name: '研发过程文档库', count: 156, transferMethod: '所有权转移', targetPermission: '管理员', selected: true }, { id: 'kb005', name: '组件设计文档库', count: 28, transferMethod: '所有权转移', targetPermission: '管理员', selected: true }, { id: 'kb006', name: '前端规范库', count: 45, transferMethod: '所有权转移', targetPermission: '管理员', selected: true }],
      documents: [{ id: 'd001', name: '技术方案.pdf', count: 156, transferMethod: '所有权转移', selected: true }],
      shares: [{ id: 'sh001', name: 'React Hooks使用指南', count: 8, transferMethod: '转移给接收者', selected: true }],
      templates: [{ id: 'ct012', name: 'React技术文档模板', count: 2, transferMethod: '转移给接收者', selected: true }],
      favorites: [{ id: 'f001', name: '收藏列表', count: 23, transferMethod: '转移给接收者', selected: true }],
      reviews: [{ id: 'r001', name: '数据安全法实施细则', count: 2, transferMethod: '转移给接收者', selected: true }],
      userGroups: [{ id: 'ug001', name: '研发文档编辑组', count: 3, transferMethod: '保留', selected: true }],
      aiUsers: [{ id: 'ai001', name: 'Code-Review Agent', count: 1, transferMethod: '转移给接收者', selected: true }],
    },
  },
  {
    id: 'h002', taskNo: '#2026-004', fromUser: '赵六', fromOrg: '法务部', toUser: '孙七', toOrg: '合规部', reason: '调岗 (法务部 → 合规部)', deadline: '2026-08-25', status: 'in_progress', priority: 'medium',
    assets: {
      knowledgeBases: [{ id: 'kb003', name: '法律法规库', count: 45, transferMethod: '协作转移', targetPermission: '管理员', selected: true }],
      documents: [{ id: 'd007', name: '数据安全法解读.pdf', count: 45, transferMethod: '所有权转移', selected: true }],
      shares: [{ id: 'sh003', name: 'API安全规范', count: 3, transferMethod: '转移给接收者', selected: true }],
      templates: [], favorites: [], reviews: [], userGroups: [], aiUsers: [],
    },
  },
];

// ============ 模型供应商 ============
export const modelProviders: ModelProvider[] = [
  {
    id: 'mp001', name: '智源研究院', type: 'embedding', status: 'active', apiBase: 'https://api.baai.cn/v1',
    models: [
      { id: 'm001', name: 'BAAI/bge-large-zh-v1.5', provider: '智源研究院', type: 'embedding', dimension: 1024, maxToken: 512, status: 'active' },
      { id: 'm002', name: 'BAAI/bge-reranker-v2-m3', provider: '智源研究院', type: 'reranker', status: 'active' },
    ],
  },
  {
    id: 'mp002', name: '阿里云通义', type: 'chat', status: 'active', apiBase: 'https://dashscope.aliyuncs.com/v1',
    models: [
      { id: 'm003', name: 'Qwen2.5-72B-Instruct', provider: '阿里云通义', type: 'chat', maxToken: 32768, status: 'active' },
      { id: 'm004', name: 'Qwen2-VL-72B', provider: '阿里云通义', type: 'vision', status: 'active' },
      { id: 'm005', name: 'Qwen-Audio', provider: '阿里云通义', type: 'asr', status: 'active' },
    ],
  },
  {
    id: 'mp003', name: 'OpenAI', type: 'embedding', status: 'active', apiBase: 'https://api.openai.com/v1',
    models: [
      { id: 'm006', name: 'text-embedding-3-large', provider: 'OpenAI', type: 'embedding', dimension: 3072, maxToken: 8192, status: 'active' },
      { id: 'm007', name: 'gpt-4o', provider: 'OpenAI', type: 'chat', maxToken: 128000, status: 'active' },
    ],
  },
];

// ============ 个人空间 ============
export const personalStat: PersonalStat = {
  accessibleKbs: 8,
  recentDocs: 12,
  favorites: 23,
  myShares: 5,
  sharedToMe: 3,
  pendingShares: 2,
};

export const recentDocs: RecentDoc[] = [
  { id: 'd003', name: 'React Hooks使用指南', kbName: '研发过程文档库', accessedAt: '2小时前' },
  { id: 'd004', name: '生产设计规范v2.0', kbName: '生产设计文档库', accessedAt: '昨天' },
  { id: 'd007', name: '数据安全法解读', kbName: '法律法规库', accessedAt: '3天前' },
  { id: 'd008', name: '2026Q1技术评审汇总', kbName: '研发过程文档库', accessedAt: '1周前' },
];

export const favoriteDocs: FavoriteDoc[] = [
  { id: 'd003', name: 'React组件设计', kbName: '研发过程文档库' },
  { id: 'd007', name: 'API安全规范', kbName: '法律法规库' },
  { id: 'd001', name: '微前端架构方案', kbName: '研发过程文档库' },
  { id: 'd006', name: '代码审查规范', kbName: '研发过程文档库' },
];

// ============ 知识图谱数据 ============

// 图谱节点和边数据（用于可视化）
export const knowledgeGraphData: KnowledgeGraphData = {
  nodes: [
    // 技术节点
    { id: 'n-react', label: 'React', type: 'technology', weight: 10, properties: { category: '前端框架', version: '18.x' } },
    { id: 'n-hooks', label: 'Hooks', type: 'concept', weight: 8, properties: { category: 'React特性' } },
    { id: 'n-usestate', label: 'useState', type: 'concept', weight: 6, properties: { type: 'State Hook' } },
    { id: 'n-useeffect', label: 'useEffect', type: 'concept', weight: 6, properties: { type: 'Effect Hook' } },
    { id: 'n-usecontext', label: 'useContext', type: 'concept', weight: 5, properties: { type: 'Context Hook' } },
    { id: 'n-vue', label: 'Vue', type: 'technology', weight: 7, properties: { category: '前端框架', version: '3.x' } },
    { id: 'n-webpack', label: 'Webpack', type: 'technology', weight: 6, properties: { category: '构建工具' } },
    { id: 'n-vite', label: 'Vite', type: 'technology', weight: 5, properties: { category: '构建工具' } },
    { id: 'n-typescript', label: 'TypeScript', type: 'technology', weight: 8, properties: { category: '编程语言' } },
    { id: 'n-microfrontend', label: '微前端', type: 'concept', weight: 7, properties: { category: '架构模式' } },
    { id: 'n-ssr', label: 'SSR', type: 'concept', weight: 5, properties: { category: '渲染模式' } },
    // 文档节点
    { id: 'n-doc001', label: '技术方案.pdf', type: 'document', weight: 6, docId: 'd001', docName: '技术方案.pdf' },
    { id: 'n-doc003', label: 'React Hooks使用指南', type: 'document', weight: 7, docId: 'd003', docName: 'React Hooks使用指南.pdf' },
    { id: 'n-doc006', label: 'React开发规范', type: 'document', weight: 6, docId: 'd006', docName: 'React开发规范.docx' },
    // 人物节点
    { id: 'n-zhangsan', label: '张三', type: 'person', weight: 5, properties: { role: '系统管理员' } },
    { id: 'n-lisi', label: '李四', type: 'person', weight: 4, properties: { role: '知识编辑' } },
    // 组织节点
    { id: 'n-rd', label: '研发中心', type: 'org', weight: 5 },
    { id: 'n-fe', label: '前端组', type: 'org', weight: 4 },
    // 事件节点
    { id: 'n-review', label: '技术评审', type: 'event', weight: 4 },
  ],
  edges: [
    // React -> Hooks -> 具体 Hooks
    { id: 'e1', source: 'n-react', target: 'n-hooks', label: '包含特性', type: 'part_of', weight: 8 },
    { id: 'e2', source: 'n-hooks', target: 'n-usestate', label: '包含', type: 'part_of', weight: 6 },
    { id: 'e3', source: 'n-hooks', target: 'n-useeffect', label: '包含', type: 'part_of', weight: 6 },
    { id: 'e4', source: 'n-hooks', target: 'n-usecontext', label: '包含', type: 'part_of', weight: 5 },
    // React 与其他技术的关系
    { id: 'e5', source: 'n-react', target: 'n-typescript', label: '常用搭配', type: 'related_to', weight: 7 },
    { id: 'e6', source: 'n-react', target: 'n-webpack', label: '构建工具', type: 'uses', weight: 5 },
    { id: 'e7', source: 'n-react', target: 'n-vite', label: '构建工具', type: 'uses', weight: 5 },
    { id: 'e8', source: 'n-react', target: 'n-vue', label: '同类框架', type: 'related_to', weight: 4 },
    { id: 'e9', source: 'n-react', target: 'n-microfrontend', label: '应用于', type: 'related_to', weight: 5 },
    { id: 'e10', source: 'n-react', target: 'n-ssr', label: '支持', type: 'related_to', weight: 4 },
    // 文档 -> 技术
    { id: 'e11', source: 'n-doc001', target: 'n-react', label: '涉及', type: 'mentions', weight: 6 },
    { id: 'e12', source: 'n-doc001', target: 'n-microfrontend', label: '涉及', type: 'mentions', weight: 5 },
    { id: 'e13', source: 'n-doc003', target: 'n-hooks', label: '详细介绍', type: 'mentions', weight: 7 },
    { id: 'e14', source: 'n-doc003', target: 'n-usestate', label: '示例', type: 'mentions', weight: 5 },
    { id: 'e15', source: 'n-doc003', target: 'n-useeffect', label: '示例', type: 'mentions', weight: 5 },
    { id: 'e16', source: 'n-doc006', target: 'n-react', label: '规范定义', type: 'mentions', weight: 6 },
    { id: 'e17', source: 'n-doc006', target: 'n-typescript', label: '规范定义', type: 'mentions', weight: 4 },
    // 人物 -> 文档
    { id: 'e18', source: 'n-zhangsan', target: 'n-doc001', label: '上传', type: 'created_by', weight: 5 },
    { id: 'e19', source: 'n-zhangsan', target: 'n-doc003', label: '上传', type: 'created_by', weight: 5 },
    { id: 'e20', source: 'n-lisi', target: 'n-doc006', label: '上传', type: 'created_by', weight: 4 },
    // 人物 -> 组织
    { id: 'e21', source: 'n-zhangsan', target: 'n-fe', label: '属于', type: 'belongs_to', weight: 4 },
    { id: 'e22', source: 'n-lisi', target: 'n-rd', label: '属于', type: 'belongs_to', weight: 3 },
    { id: 'e23', source: 'n-fe', target: 'n-rd', label: '子部门', type: 'part_of', weight: 4 },
    // 事件 -> 文档
    { id: 'e24', source: 'n-review', target: 'n-doc001', label: '评审对象', type: 'references', weight: 4 },
    { id: 'e25', source: 'n-review', target: 'n-doc003', label: '评审对象', type: 'references', weight: 3 },
    // 技术依赖
    { id: 'e26', source: 'n-microfrontend', target: 'n-webpack', label: '依赖', type: 'depends_on', weight: 4 },
    { id: 'e27', source: 'n-vite', target: 'n-typescript', label: '支持', type: 'related_to', weight: 3 },
  ],
};

// 实体列表
export const graphEntities: GraphEntity[] = [
  { id: 'ge001', name: 'React', type: 'technology', typeLabel: '技术', mentionCount: 45, docCount: 8, relations: 12, source: '自动抽取', confidence: 0.98, extractedAt: '2026-08-10' },
  { id: 'ge002', name: 'Hooks', type: 'concept', typeLabel: '概念', mentionCount: 32, docCount: 5, relations: 8, source: '自动抽取', confidence: 0.95, extractedAt: '2026-08-10' },
  { id: 'ge003', name: 'useState', type: 'concept', typeLabel: '概念', mentionCount: 18, docCount: 3, relations: 4, source: '自动抽取', confidence: 0.92, extractedAt: '2026-08-10' },
  { id: 'ge004', name: 'useEffect', type: 'concept', typeLabel: '概念', mentionCount: 16, docCount: 3, relations: 4, source: '自动抽取', confidence: 0.91, extractedAt: '2026-08-10' },
  { id: 'ge005', name: 'TypeScript', type: 'technology', typeLabel: '技术', mentionCount: 28, docCount: 6, relations: 7, source: '自动抽取', confidence: 0.97, extractedAt: '2026-08-10' },
  { id: 'ge006', name: '微前端', type: 'concept', typeLabel: '概念', mentionCount: 22, docCount: 4, relations: 6, source: '自动抽取', confidence: 0.89, extractedAt: '2026-08-10' },
  { id: 'ge007', name: 'Webpack', type: 'technology', typeLabel: '技术', mentionCount: 15, docCount: 3, relations: 4, source: '自动抽取', confidence: 0.88, extractedAt: '2026-08-10' },
  { id: 'ge008', name: 'Vite', type: 'technology', typeLabel: '技术', mentionCount: 12, docCount: 2, relations: 3, source: '自动抽取', confidence: 0.86, extractedAt: '2026-08-10' },
  { id: 'ge009', name: '张三', type: 'person', typeLabel: '人物', mentionCount: 35, docCount: 10, relations: 5, source: '自动抽取', confidence: 0.99, extractedAt: '2026-08-10' },
  { id: 'ge010', name: '李四', type: 'person', typeLabel: '人物', mentionCount: 18, docCount: 5, relations: 3, source: '自动抽取', confidence: 0.97, extractedAt: '2026-08-10' },
  { id: 'ge011', name: '研发中心', type: 'org', typeLabel: '组织', mentionCount: 20, docCount: 7, relations: 4, source: '自动抽取', confidence: 0.94, extractedAt: '2026-08-10' },
  { id: 'ge012', name: '技术评审', type: 'event', typeLabel: '事件', mentionCount: 10, docCount: 3, relations: 3, source: '自动抽取', confidence: 0.85, extractedAt: '2026-08-10' },
  { id: 'ge013', name: 'Vue', type: 'technology', typeLabel: '技术', mentionCount: 8, docCount: 2, relations: 2, source: '自动抽取', confidence: 0.82, extractedAt: '2026-08-10' },
  { id: 'ge014', name: 'SSR', type: 'concept', typeLabel: '概念', mentionCount: 6, docCount: 1, relations: 2, source: '自动抽取', confidence: 0.78, extractedAt: '2026-08-10' },
  { id: 'ge015', name: 'useContext', type: 'concept', typeLabel: '概念', mentionCount: 5, docCount: 1, relations: 2, source: '自动抽取', confidence: 0.80, extractedAt: '2026-08-10' },
];

// 关系列表
export const graphRelations: GraphRelation[] = [
  { id: 'gr001', sourceEntity: 'React', sourceType: '技术', relation: '包含特性', targetEntity: 'Hooks', targetType: '概念', confidence: 0.98, docName: 'React Hooks使用指南.pdf', extractedAt: '2026-08-10' },
  { id: 'gr002', sourceEntity: 'Hooks', sourceType: '概念', relation: '包含', targetEntity: 'useState', targetType: '概念', confidence: 0.95, docName: 'React Hooks使用指南.pdf', extractedAt: '2026-08-10' },
  { id: 'gr003', sourceEntity: 'Hooks', sourceType: '概念', relation: '包含', targetEntity: 'useEffect', targetType: '概念', confidence: 0.94, docName: 'React Hooks使用指南.pdf', extractedAt: '2026-08-10' },
  { id: 'gr004', sourceEntity: 'React', sourceType: '技术', relation: '常用搭配', targetEntity: 'TypeScript', targetType: '技术', confidence: 0.92, docName: 'React开发规范.docx', extractedAt: '2026-08-10' },
  { id: 'gr005', sourceEntity: 'React', sourceType: '技术', relation: '构建工具', targetEntity: 'Webpack', targetType: '技术', confidence: 0.88, docName: '技术方案.pdf', extractedAt: '2026-08-10' },
  { id: 'gr006', sourceEntity: 'React', sourceType: '技术', relation: '构建工具', targetEntity: 'Vite', targetType: '技术', confidence: 0.86, docName: '技术方案.pdf', extractedAt: '2026-08-10' },
  { id: 'gr007', sourceEntity: 'React', sourceType: '技术', relation: '同类框架', targetEntity: 'Vue', targetType: '技术', confidence: 0.82, docName: '技术方案.pdf', extractedAt: '2026-08-10' },
  { id: 'gr008', sourceEntity: 'React', sourceType: '技术', relation: '应用于', targetEntity: '微前端', targetType: '概念', confidence: 0.89, docName: '技术方案.pdf', extractedAt: '2026-08-10' },
  { id: 'gr009', sourceEntity: '张三', sourceType: '人物', relation: '上传', targetEntity: '技术方案.pdf', targetType: '文档', confidence: 0.99, docName: '技术方案.pdf', extractedAt: '2026-08-10' },
  { id: 'gr010', sourceEntity: '张三', sourceType: '人物', relation: '上传', targetEntity: 'React Hooks使用指南.pdf', targetType: '文档', confidence: 0.99, docName: 'React Hooks使用指南.pdf', extractedAt: '2026-08-10' },
  { id: 'gr011', sourceEntity: '李四', sourceType: '人物', relation: '上传', targetEntity: 'React开发规范.docx', targetType: '文档', confidence: 0.97, docName: 'React开发规范.docx', extractedAt: '2026-08-10' },
  { id: 'gr012', sourceEntity: '张三', sourceType: '人物', relation: '属于', targetEntity: '前端组', targetType: '组织', confidence: 0.94, docName: '技术方案.pdf', extractedAt: '2026-08-10' },
  { id: 'gr013', sourceEntity: '前端组', sourceType: '组织', relation: '子部门', targetEntity: '研发中心', targetType: '组织', confidence: 0.96, docName: '技术方案.pdf', extractedAt: '2026-08-10' },
  { id: 'gr014', sourceEntity: '技术评审', sourceType: '事件', relation: '评审对象', targetEntity: '技术方案.pdf', targetType: '文档', confidence: 0.85, docName: '评审记录.docx', extractedAt: '2026-08-10' },
  { id: 'gr015', sourceEntity: '微前端', sourceType: '概念', relation: '依赖', targetEntity: 'Webpack', targetType: '技术', confidence: 0.84, docName: '技术方案.pdf', extractedAt: '2026-08-10' },
  { id: 'gr016', sourceEntity: 'React', sourceType: '技术', relation: '支持', targetEntity: 'SSR', targetType: '概念', confidence: 0.78, docName: '技术方案.pdf', extractedAt: '2026-08-10' },
  { id: 'gr017', sourceEntity: 'Hooks', sourceType: '概念', relation: '包含', targetEntity: 'useContext', targetType: '概念', confidence: 0.80, docName: 'React Hooks使用指南.pdf', extractedAt: '2026-08-10' },
  { id: 'gr018', sourceEntity: 'Vite', sourceType: '技术', relation: '支持', targetEntity: 'TypeScript', targetType: '技术', confidence: 0.83, docName: '技术方案.pdf', extractedAt: '2026-08-10' },
];

// 图谱构建任务
export const graphBuildTasks: GraphBuildTask[] = [
  { id: 'gt001', kbId: 'kb001', kbName: '研发过程文档库', docCount: 156, entityCount: 15, relationCount: 18, status: 'completed', model: 'Qwen2.5-72B-Instruct', startedAt: '2026-08-10 10:00:00', completedAt: '2026-08-10 10:15:32', duration: '15分32秒' },
  { id: 'gt002', kbId: 'kb003', kbName: '法律法规库', docCount: 234, entityCount: 42, relationCount: 68, status: 'completed', model: 'Qwen2.5-72B-Instruct', startedAt: '2026-08-08 14:00:00', completedAt: '2026-08-08 14:28:15', duration: '28分15秒' },
  { id: 'gt003', kbId: 'kb002', kbName: '生产设计文档库', docCount: 89, entityCount: 0, relationCount: 0, status: 'processing', progress: 45, model: 'Qwen2.5-72B-Instruct', startedAt: '2026-08-16 09:00:00' },
  { id: 'gt004', kbId: 'kb004', kbName: '技术规范库', docCount: 67, entityCount: 0, relationCount: 0, status: 'pending', model: 'Qwen2.5-72B-Instruct', startedAt: '-' },
];
