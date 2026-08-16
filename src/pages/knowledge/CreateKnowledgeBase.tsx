import React, { useState } from 'react';
import { Card, Steps, Button, Form, Input, Select, Radio, Space, Typography, Row, Col, Table, Tag, Checkbox, InputNumber, Slider, message, Result, Modal, Empty } from 'antd';
import { useNavigate } from 'react-router-dom';
import { chunkTemplates, users, userGroups, organizations, aiUsers } from '../../mock';
import { UserOutlined, TeamOutlined, ApartmentOutlined, RobotOutlined, DeleteOutlined, InfoCircleOutlined, FileTextOutlined, DatabaseOutlined, SafetyOutlined, EyeOutlined, ExperimentOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;
const { TextArea } = Input;

interface AuthorizedSubject {
  key: string;
  id: string;
  subject: string;
  type: string;
  typeLabel: string;
  permission: string[];
}

const permissionOptions = [
  { label: '查看', value: '查看' },
  { label: '编辑', value: '编辑' },
  { label: '检索', value: '检索' },
  { label: '管理员', value: '管理员' },
];

// Flatten organizations for selection
const flattenOrgs = (orgs: typeof organizations): { id: string; name: string; path: string }[] => {
  const result: { id: string; name: string; path: string }[] = [];
  const walk = (nodes: typeof organizations, parentPath: string) => {
    nodes.forEach(n => {
      const path = parentPath ? `${parentPath} > ${n.name}` : n.name;
      result.push({ id: n.id, name: n.name, path });
      if (n.children) walk(n.children, path);
    });
  };
  walk(orgs, '');
  return result;
};

const CreateKnowledgeBase: React.FC = () => {
  const navigate = useNavigate();
  const [current, setCurrent] = useState(0);
  const [selectedTemplate, setSelectedTemplate] = useState('ct001');
  const [success, setSuccess] = useState(false);
  const [visibility, setVisibility] = useState<'public' | 'controlled' | 'private'>('private');

  // Step 1: Basic info enhanced
  const [metadataTags, setMetadataTags] = useState<string[]>([]);

  // Step 2: Chunk config
  const [chunkMode, setChunkMode] = useState<'general' | 'parent_child'>('general');
  const [parentChunkMode, setParentChunkMode] = useState<'paragraph' | 'full_doc'>('paragraph');
  const [chunkOverlap, setChunkOverlap] = useState(50);
  const [cleanText, setCleanText] = useState(true);
  const [removeUrls, setRemoveUrls] = useState(false);
  const [showChunkPreview, setShowChunkPreview] = useState(false);

  // Step 3: Permission enhanced
  const [permExpiryEnabled, setPermExpiryEnabled] = useState(false);
  const [permExpiryDate, setPermExpiryDate] = useState('');
  const [auditLogEnabled, setAuditLogEnabled] = useState(true);
  const [watermarkEnabled, setWatermarkEnabled] = useState(false);
  const [authorizedList, setAuthorizedList] = useState<AuthorizedSubject[]>([
    { key: '1', id: 'u001', subject: '张三', type: 'user', typeLabel: '👤 用户', permission: ['管理员'] },
    { key: '2', id: 'ug001', subject: '研发文档编辑组', type: 'group', typeLabel: '👥 用户组', permission: ['编辑'] },
    { key: '3', id: 'org-rd', subject: '研发中心', type: 'org', typeLabel: '🏢 组织', permission: ['查看'] },
    { key: '4', id: 'ai001', subject: 'Code-Review', type: 'ai', typeLabel: '🤖 Agent', permission: ['检索'] },
  ]);

  // Modal state
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [addModalType, setAddModalType] = useState<'user' | 'group' | 'org' | 'ai'>('user');
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [rowPermissions, setRowPermissions] = useState<Record<string, string[]>>({});

  // Flatten orgs for modal
  const flatOrgList = flattenOrgs(organizations);

  // Open add modal
  const openAddModal = (type: 'user' | 'group' | 'org' | 'ai') => {
    setAddModalType(type);
    setSelectedRowKeys([]);
    setRowPermissions({});
    setAddModalOpen(true);
  };

  // Modal title
  const modalTitle = {
    user: '添加授权用户',
    group: '添加授权用户组',
    org: '添加授权组织',
    ai: '添加授权AI使用者',
  }[addModalType];

  // Modal data source & columns based on type
  const modalDataSource = (() => {
    switch (addModalType) {
      case 'user':
        return users.map(u => ({ id: u.id, name: u.realName, desc: u.orgName, extra: u.roles.join(', ') }));
      case 'group':
        return userGroups.map(g => ({ id: g.id, name: g.name, desc: g.description, extra: `${g.memberCount}人` }));
      case 'org':
        return flatOrgList.map(o => ({ id: o.id, name: o.name, desc: o.path, extra: '' }));
      case 'ai':
        return aiUsers.map(a => ({ id: a.id, name: a.name, desc: a.description, extra: a.type }));
      default:
        return [];
    }
  })();

  const modalColumns = (() => {
    const base = [
      { title: addModalType === 'user' ? '姓名' : '名称', dataIndex: 'name', key: 'name' },
      { title: addModalType === 'org' ? '路径' : '描述', dataIndex: 'desc', key: 'desc' },
    ];
    const permCol = {
      title: '授权权限',
      key: 'permission',
      width: 260,
      render: (_: unknown, record: any) => {
        const isSelected = selectedRowKeys.includes(record.id);
        const isAlreadyAuthorized = authorizedList.some(a => a.id === record.id);
        const options = addModalType === 'ai'
          ? permissionOptions.filter(p => p.value === '检索' || p.value === '查看')
          : permissionOptions;
        return (
          <Checkbox.Group
            value={rowPermissions[record.id] || []}
            disabled={!isSelected || isAlreadyAuthorized}
            onChange={(checkedValues) => {
              setRowPermissions(prev => ({ ...prev, [record.id]: checkedValues as string[] }));
            }}
            options={options}
          />
        );
      },
    };
    if (addModalType === 'user') return [...base, { title: '角色', dataIndex: 'extra', key: 'extra' }, permCol];
    if (addModalType === 'group') return [...base, { title: '成员数', dataIndex: 'extra', key: 'extra' }, permCol];
    if (addModalType === 'ai') return [...base, { title: '类型', dataIndex: 'extra', key: 'extra' }, permCol];
    return [...base, permCol];
  })();

  // Confirm add
  const handleAddConfirm = () => {
    const typeLabelMap = { user: '👤 用户', group: '👥 用户组', org: '🏢 组织', ai: '🤖 ' + (aiUsers.find(a => a.id === selectedRowKeys[0])?.type || 'AI') };
    const newItems: AuthorizedSubject[] = selectedRowKeys.map(key => {
      const item = modalDataSource.find(d => d.id === key)!;
      return {
        key: `${Date.now()}-${key}`,
        id: item.id,
        subject: item.name,
        type: addModalType,
        typeLabel: addModalType === 'ai'
          ? `🤖 ${aiUsers.find(a => a.id === key)?.type || 'AI'}`
          : typeLabelMap[addModalType],
        permission: rowPermissions[key as string] || [],
      };
    });
    setAuthorizedList([...authorizedList, ...newItems]);
    message.success(`已添加 ${newItems.length} 个授权主体`);
    setAddModalOpen(false);
    setSelectedRowKeys([]);
    setRowPermissions({});
  };

  // Remove authorized
  const handleRemoveAuthorized = (key: string) => {
    const item = authorizedList.find(a => a.key === key);
    setAuthorizedList(authorizedList.filter(a => a.key !== key));
    message.success(`已移除 ${item?.subject || ''} 的授权`);
  };

  const steps = [
    { title: '基本信息', key: 0 },
    { title: '模型与切块', key: 1 },
    { title: '权限设置', key: 2 },
  ];

  if (success) {
    return (
      <Card>
        <Result
          status="success"
          title="知识库创建成功！"
          subTitle="📄 研发过程文档库"
          extra={[
            <Button type="primary" key="upload" onClick={() => navigate('/knowledge/upload/kb001')}>上传文档</Button>,
            <Button key="search" onClick={() => navigate('/knowledge/retrieval-test/kb001')}>检索测试</Button>,
            <Button key="config" onClick={() => navigate('/knowledge/detail/kb001')}>进一步配置</Button>,
            <Button key="back" onClick={() => navigate('/knowledge/list')}>返回知识库列表</Button>,
          ]}
        />
      </Card>
    );
  }

  return (
    <Card>
      <Steps current={current} items={steps.map(s => ({ title: s.title }))} style={{ marginBottom: 32 }} />

      {current === 0 && (
        <Form layout="vertical" style={{ maxWidth: 700 }}>
          <Form.Item label="知识库名称 *" name="name" rules={[{ required: true }]}>
            <Input placeholder="研发过程文档库" />
          </Form.Item>
          <Form.Item label="知识库描述" name="description">
            <TextArea rows={3} placeholder="存储研发过程中的设计文档、技术方案、评审记录等..." />
          </Form.Item>

          <Form.Item label="知识库图标" name="icon">
            <Radio.Group defaultValue="📄">
              <Radio.Button value="📄">📄</Radio.Button>
              <Radio.Button value="📘">📘</Radio.Button>
              <Radio.Button value="🔧">🔧</Radio.Button>
              <Radio.Button value="⚖️">⚖️</Radio.Button>
              <Radio.Button value="📊">📊</Radio.Button>
              <Radio.Button value="🏗️">🏗️</Radio.Button>
            </Radio.Group>
          </Form.Item>
          <Form.Item label="元数据标签">
            <Select
              mode="tags"
              style={{ width: '100%' }}
              placeholder="添加自定义标签，如：部门、项目、密级..."
              value={metadataTags}
              onChange={setMetadataTags}
            />
            <Text type="secondary" style={{ fontSize: 12 }}>用于文档筛选和精细化权限控制，支持按标签过滤检索</Text>
          </Form.Item>
        </Form>
      )}

      {current === 1 && (
        <div style={{ maxWidth: 800 }}>
          {/* ━━━ KB级配置：全局统一，不可逐文档覆盖 ━━━ */}
          <div style={{ marginBottom: 8 }}>
            <Title level={5} style={{ display: 'inline' }}>知识库级配置</Title>
            <Tag color="blue" style={{ marginLeft: 8 }}>全局统一</Tag>
          </div>
          <Text type="secondary" style={{ fontSize: 12, display: 'block', marginBottom: 16 }}>
            以下配置作用于整个知识库，所有文档共享。Embedding模型决定向量维度，同一知识库内必须统一。
          </Text>

          {/* 嵌入模型 */}
          <Form layout="vertical">
            <Form.Item label="嵌入模型 *" name="embeddingModel" extra="创建后不可更改，如需切换请新建知识库">
              <Select defaultValue="m001" style={{ width: '100%' }}>
                <Select.Option value="m001">BAAI/bge-large-zh-v1.5 (维度: 1024 | 最大Token: 512 | 智源)</Select.Option>
                <Select.Option value="m006">text-embedding-3-large (维度: 3072 | 最大Token: 8192 | OpenAI)</Select.Option>
                <Select.Option value="m002">BAAI/bge-m3 (维度: 1024 | 多语言 | 智源)</Select.Option>
                <Select.Option value="m003">jina-embeddings-v2-base-zh (维度: 768 | 最大Token: 8192 | Jina)</Select.Option>
              </Select>
            </Form.Item>
          </Form>

          {/* ━━━ 文档级默认配置：上传时可逐文档覆盖 ━━━ */}
          <div style={{ marginTop: 32, marginBottom: 8, borderTop: '1px solid #e8e8e8', paddingTop: 24 }}>
            <Title level={5} style={{ display: 'inline' }}>默认文档切块策略</Title>
            <Tag color="orange" style={{ marginLeft: 8 }}>可逐文档覆盖</Tag>
          </div>
          <Text type="secondary" style={{ fontSize: 12, display: 'block', marginBottom: 16 }}>
            以下为知识库的默认切块配置。上传文档时可针对单个文档自定义切块策略，未单独配置的文档将使用此默认值。
          </Text>

          {/* 切块模板 */}
          <Title level={5}>切块模板</Title>
          <Row gutter={[12, 12]} style={{ marginBottom: 16 }}>
            {chunkTemplates.filter(t => t.type === 'preset').map(t => (
              <Col span={6} key={t.id}>
                <Card
                  size="small"
                  hoverable
                  style={{
                    border: selectedTemplate === t.id ? '2px solid #1890FF' : '1px solid #d9d9d9',
                    textAlign: 'center',
                    cursor: 'pointer',
                  }}
                  onClick={() => setSelectedTemplate(t.id)}
                >
                  <div style={{ fontSize: 32 }}>{t.icon}</div>
                  <Text strong>{t.name}</Text>
                  <br />
                  <Text type="secondary" style={{ fontSize: 12 }}>{t.description}</Text>
                </Card>
              </Col>
            ))}
          </Row>

          {/* 切块模式 - Dify Parent-child inspired */}
          <Title level={5}>切块模式</Title>
          <Radio.Group
            value={chunkMode}
            onChange={(e) => setChunkMode(e.target.value)}
            style={{ width: '100%' }}
          >
            <Space direction="vertical" style={{ width: '100%' }}>
              <Radio value="general" style={{ display: 'flex', alignItems: 'flex-start', padding: '8px 12px', border: chunkMode === 'general' ? '2px solid #1890FF' : '1px solid #d9d9d9', borderRadius: 6, width: '100%' }}>
                <Space direction="vertical" size={0}>
                  <Text strong>📄 通用模式</Text>
                  <Text type="secondary" style={{ fontSize: 12 }}>所有切块使用相同设置，匹配的块直接作为检索结果返回</Text>
                </Space>
              </Radio>
              <Radio value="parent_child" style={{ display: 'flex', alignItems: 'flex-start', padding: '8px 12px', border: chunkMode === 'parent_child' ? '2px solid #1890FF' : '1px solid #d9d9d9', borderRadius: 6, width: '100%' }}>
                <Space direction="vertical" size={0}>
                  <Text strong>🌳 父子模式 <Tag color="blue" style={{ fontSize: 10 }}>高级</Tag></Text>
                  <Text type="secondary" style={{ fontSize: 12 }}>子块用于精确匹配，父块提供更完整上下文，兼顾检索精度与上下文完整性</Text>
                </Space>
              </Radio>
            </Space>
          </Radio.Group>

          {/* 父子模式额外设置 */}
          {chunkMode === 'parent_child' && (
            <Form layout="vertical" style={{ marginTop: 12 }}>
              <Form.Item label="父块切分方式">
                <Radio.Group
                  value={parentChunkMode}
                  onChange={(e) => setParentChunkMode(e.target.value)}
                >
                  <Radio value="paragraph">按段落切分 (适合长文档)</Radio>
                  <Radio value="full_doc">整篇文档 (适合短文档，最多10000 Token)</Radio>
                </Radio.Group>
              </Form.Item>
            </Form>
          )}

          {/* 切块参数配置 */}
          <Title level={5} style={{ marginTop: 24 }}>切块参数配置</Title>
          <Form layout="vertical">
            <Form.Item label="分块Token数" name="chunkTokenNum">
              <Row>
                <Col span={16}>
                  <Slider min={128} max={2048} defaultValue={512} marks={{ 128: '128', 512: '512(推荐)', 1024: '1024', 2048: '2048' }} />
                </Col>
                <Col span={8}>
                  <InputNumber defaultValue={512} min={128} max={2048} style={{ width: '100%' }} />
                </Col>
              </Row>
            </Form.Item>
            <Form.Item label="分块重叠 (Chunk Overlap)">
              <Row>
                <Col span={16}>
                  <Slider
                    min={0} max={200} value={chunkOverlap}
                    onChange={setChunkOverlap}
                    marks={{ 0: '0', 50: '50(推荐)', 100: '100', 200: '200' }}
                  />
                </Col>
                <Col span={8}>
                  <InputNumber
                    value={chunkOverlap} min={0} max={200}
                    onChange={(v) => setChunkOverlap(v || 0)}
                    style={{ width: '100%' }}
                  />
                </Col>
              </Row>
              <Text type="secondary" style={{ fontSize: 12 }}>相邻块之间的重叠字符数，保留语义连续性，防止信息被截断</Text>
            </Form.Item>
            <Form.Item label="分隔符" name="delimiter">
              <Select mode="tags" defaultValue={['\\n']} style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item label="布局识别引擎" name="layoutRecognize">
              <Select defaultValue="DeepDOC" style={{ width: 200 }}>
                <Select.Option value="DeepDOC">DeepDOC</Select.Option>
                <Select.Option value="Mineru">Mineru</Select.Option>
                <Select.Option value="Docling">Docling</Select.Option>
                <Select.Option value="PaddleOCR">PaddleOCR</Select.Option>
              </Select>
            </Form.Item>

            {/* 文本预处理 - Dify inspired */}
            <div style={{ padding: 12, background: '#FAFAFA', borderRadius: 6, marginBottom: 16 }}>
              <Text strong>文本预处理</Text>
              <div style={{ marginTop: 8 }}>
                <Checkbox checked={cleanText} onChange={(e) => setCleanText(e.target.checked)}>
                  清理连续空格、换行符和制表符
                </Checkbox>
              </div>
              <div style={{ marginTop: 4 }}>
                <Checkbox checked={removeUrls} onChange={(e) => setRemoveUrls(e.target.checked)}>
                  移除所有 URL 和邮箱地址
                </Checkbox>
              </div>
            </div>

            <Form.Item name="autoKeywords">
              <Space>
                <Checkbox>自动关键词提取</Checkbox>
                <InputNumber placeholder="数量" defaultValue={3} min={1} max={10} />
              </Space>
            </Form.Item>
            <Form.Item name="autoQuestions">
              <Space>
                <Checkbox>自动问题提取</Checkbox>
                <InputNumber placeholder="数量" defaultValue={3} min={1} max={10} />
              </Space>
            </Form.Item>
            <Form.Item name="raptor">
              <Checkbox>RAPTOR 递归抽象处理</Checkbox>
            </Form.Item>
            <Form.Item name="knowledgeGraph">
              <Checkbox defaultChecked>知识图谱构建</Checkbox>
            </Form.Item>
          </Form>

          {/* 切块预览 - RAGFlow inspired */}
          <div style={{ marginTop: 16 }}>
            <Space style={{ marginBottom: 8 }}>
              <Button
                type="default"
                icon={<ExperimentOutlined />}
                onClick={() => setShowChunkPreview(!showChunkPreview)}
              >
                {showChunkPreview ? '隐藏预览' : '预览切块效果'}
              </Button>
              <Text type="secondary" style={{ fontSize: 12 }}>上传文档后可预览实际切块效果</Text>
            </Space>
            {showChunkPreview && (
              <div style={{ border: '1px solid #d9d9d9', borderRadius: 6, padding: 16, background: '#FAFAFA' }}>
                <Text strong>切块预览 (示例)</Text>
                <div style={{ marginTop: 8, padding: 12, background: '#fff', border: '1px solid #e8e8e8', borderRadius: 4 }}>
                  <Tag color="blue" style={{ marginBottom: 4 }}>Chunk #1 · 487 tokens</Tag>
                  <p style={{ fontSize: 13, margin: 0, color: '#333' }}>
                    本文档描述了研发过程管理规范，包括需求分析、设计评审、代码审查、测试验收等环节的标准流程...
                  </p>
                </div>
                <div style={{ marginTop: 8, padding: 12, background: '#fff', border: '1px solid #e8e8e8', borderRadius: 4 }}>
                  <Tag color="blue" style={{ marginBottom: 4 }}>Chunk #2 · 512 tokens</Tag>
                  <p style={{ fontSize: 13, margin: 0, color: '#333' }}>
                    需求分析阶段需要产出需求规格说明书，明确功能需求、非功能需求和约束条件，由产品经理负责...
                  </p>
                </div>
                <div style={{ marginTop: 8, padding: 12, background: '#fff', border: '1px solid #e8e8e8', borderRadius: 4 }}>
                  <Tag color="blue" style={{ marginBottom: 4 }}>Chunk #3 · 423 tokens</Tag>
                  <p style={{ fontSize: 13, margin: 0, color: '#333' }}>
                    设计评审应邀请相关技术专家参与，重点评审架构设计、接口设计、数据库设计等技术方案...
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {current === 2 && (
        <div style={{ maxWidth: 800 }}>
          <Title level={5}>访问权限</Title>
          <Form layout="vertical" initialValues={{ visibility: 'private' }}>
            <Form.Item label="知识库可见性" name="visibility">
              <Radio.Group
                value={visibility}
                onChange={(e) => setVisibility(e.target.value)}
              >
                <Radio value="public">公开 (所有有"知识查看"角色的用户可见)</Radio>
                <br />
                <Radio value="controlled">受控 (仅授权用户/组/AI使用者可见)</Radio>
                <br />
                <Radio value="private">私有 (仅创建者和管理员可见)</Radio>
              </Radio.Group>
            </Form.Item>
          </Form>

          {visibility === 'controlled' && (
            <>
              <Title level={5}>授权管理</Title>
              <Space style={{ marginBottom: 16 }}>
                <Button icon={<UserOutlined />} onClick={() => openAddModal('user')}>添加用户</Button>
                <Button icon={<TeamOutlined />} onClick={() => openAddModal('group')}>添加用户组</Button>
                <Button icon={<ApartmentOutlined />} onClick={() => openAddModal('org')}>添加组织</Button>
                <Button icon={<RobotOutlined />} onClick={() => openAddModal('ai')}>添加AI使用者</Button>
              </Space>
              <Table
                size="small"
                pagination={false}
                dataSource={authorizedList}
                locale={{ emptyText: <Empty description="暂无授权，请添加授权主体" /> }}
                columns={[
                  { title: '主体', dataIndex: 'subject', key: 'subject' },
                  { title: '类型', dataIndex: 'typeLabel', key: 'typeLabel' },
                  { title: '权限', dataIndex: 'permission', key: 'permission', render: (p: string[]) => p.map(perm => <Tag color="blue" key={perm} style={{ marginRight: 4 }}>{perm}</Tag>) },
                  {
                    title: '操作', key: 'action', render: (_: unknown, record: AuthorizedSubject) => (
                      <Button
                        type="link"
                        size="small"
                        danger
                        icon={<DeleteOutlined />}
                        onClick={() => handleRemoveAuthorized(record.key)}
                      >
                        移除
                      </Button>
                    ),
                  },
                ]}
              />
              <div style={{ marginTop: 16, padding: 12, background: '#FAFAFA', borderRadius: 6 }}>
                <Text type="secondary">权限级别说明:</Text>
                <br />
                <Text type="secondary" style={{ fontSize: 12 }}>• 查看: 可浏览和检索知识库内容</Text>
                <br />
                <Text type="secondary" style={{ fontSize: 12 }}>• 编辑: 可上传、编辑、删除文档</Text>
                <br />
                <Text type="secondary" style={{ fontSize: 12 }}>• 检索: 仅可通过API检索 (适用于AI使用者)</Text>
                <br />
                <Text type="secondary" style={{ fontSize: 12 }}>• 管理员: 可管理知识库配置、权限和模型</Text>
              </div>

              {/* 高级权限设置 - MaxKB/FastGPT inspired */}
              <div style={{ marginTop: 16, padding: 16, background: '#FAFAFA', borderRadius: 6 }}>
                <Text strong>高级安全设置</Text>
                <div style={{ marginTop: 12 }}>
                  <Space align="start">
                    <Checkbox
                      checked={permExpiryEnabled}
                      onChange={(e) => setPermExpiryEnabled(e.target.checked)}
                    >
                      <Text strong>权限到期失效</Text>
                    </Checkbox>
                  </Space>
                  {permExpiryEnabled && (
                    <div style={{ marginTop: 8, marginLeft: 24 }}>
                      <Input
                        type="date"
                        value={permExpiryDate}
                        onChange={(e) => setPermExpiryDate(e.target.value)}
                        style={{ width: 200 }}
                        placeholder="选择到期日期"
                      />
                      <Text type="secondary" style={{ fontSize: 12, marginLeft: 8 }}>到期后所有授权自动失效，需重新授权</Text>
                    </div>
                  )}
                </div>
                <div style={{ marginTop: 12 }}>
                  <Checkbox
                    checked={auditLogEnabled}
                    onChange={(e) => setAuditLogEnabled(e.target.checked)}
                  >
                    <Text strong>启用操作审计日志</Text>
                  </Checkbox>
                  <br />
                  <Text type="secondary" style={{ fontSize: 12, marginLeft: 24 }}>记录所有检索、查看、编辑操作，支持安全审计追溯</Text>
                </div>
                <div style={{ marginTop: 12 }}>
                  <Checkbox
                    checked={watermarkEnabled}
                    onChange={(e) => setWatermarkEnabled(e.target.checked)}
                  >
                    <Text strong>文档水印保护</Text>
                  </Checkbox>
                  <br />
                  <Text type="secondary" style={{ fontSize: 12, marginLeft: 24 }}>查看文档时自动添加用户信息水印，防止截图泄露</Text>
                </div>
              </div>

              {/* 文档级权限策略 */}
              <div style={{ marginTop: 16, padding: 16, background: '#FAFAFA', borderRadius: 6 }}>
                <Text strong>文档级权限策略</Text>
                <Text type="secondary" style={{ fontSize: 12, display: 'block', marginTop: 4 }}>
                  知识库级授权为默认权限，上传文档后可对单个文档设置更细粒度的权限覆盖
                </Text>
                <div style={{ marginTop: 12 }}>
                  <Radio.Group defaultValue="inherit">
                    <Space direction="vertical">
                      <Radio value="inherit">
                        <Text strong>继承知识库权限</Text>
                        <Text type="secondary" style={{ fontSize: 12 }}> · 所有文档默认使用知识库级授权，无需单独配置</Text>
                      </Radio>
                      <Radio value="override">
                        <Text strong>允许文档级权限覆盖</Text>
                        <Text type="secondary" style={{ fontSize: 12 }}> · 上传文档时可单独设置文档的可见性和授权</Text>
                      </Radio>
                      <Radio value="strict">
                        <Text strong>强制文档级授权</Text>
                        <Text type="secondary" style={{ fontSize: 12 }}> · 每个文档必须单独授权才能被访问，知识库级授权不生效</Text>
                      </Radio>
                    </Space>
                  </Radio.Group>
                </div>
                <div style={{ marginTop: 12, padding: 10, background: '#fff', border: '1px solid #e8e8e8', borderRadius: 4 }}>
                  <Space>
                    <InfoCircleOutlined style={{ color: '#1890ff' }} />
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      文档级权限优先级高于知识库级权限。例如：知识库授权"张三"可查看，但某文档设置为"私有"，则张三无法查看该文档。
                    </Text>
                  </Space>
                </div>
              </div>
            </>
          )}

          {visibility === 'public' && (
            <div style={{ marginTop: 16, padding: 16, background: '#f6ffed', border: '1px solid #b7eb8f', borderRadius: 6 }}>
              <Text>🔓 公开模式：所有拥有"知识查看"角色的用户均可访问此知识库，无需单独授权。</Text>
            </div>
          )}

          {visibility === 'private' && (
            <div style={{ marginTop: 16, padding: 16, background: '#fff7e6', border: '1px solid #ffd591', borderRadius: 6 }}>
              <Text>🔒 私有模式：仅创建者和系统管理员可访问此知识库，其他用户不可见。</Text>
            </div>
          )}
        </div>
      )}

      <div style={{ marginTop: 24, textAlign: 'right' }}>
        <Space>
          {current > 0 && <Button onClick={() => setCurrent(current - 1)}>← 上一步</Button>}
          {current < 2 && <Button type="primary" onClick={() => setCurrent(current + 1)}>下一步 →</Button>}
          {current === 2 && (
            <Button type="primary" onClick={() => { setSuccess(true); message.success('知识库创建成功！'); }}>
              创建知识库
            </Button>
          )}
          <Button onClick={() => navigate('/knowledge/list')}>取消</Button>
        </Space>
      </div>

      {/* Add Authorization Modal */}
      <Modal
        title={modalTitle}
        open={addModalOpen}
        onOk={handleAddConfirm}
        onCancel={() => { setAddModalOpen(false); setSelectedRowKeys([]); setRowPermissions({}); }}
        width={850}
        okText="添加"
        cancelText="取消"
        okButtonProps={{ disabled: selectedRowKeys.length === 0 || selectedRowKeys.some(k => !(rowPermissions[k as string]?.length)) }}
      >
        <Table
          size="small"
          rowSelection={{
            selectedRowKeys,
            onChange: (selectedKeys: React.Key[]) => {
              setSelectedRowKeys(selectedKeys);
              setRowPermissions(prev => {
                const next = { ...prev };
                selectedKeys.forEach(key => {
                  if (!next[key as string]) {
                    next[key as string] = addModalType === 'ai' ? ['检索'] : ['查看'];
                  }
                });
                Object.keys(next).forEach(key => {
                  if (!selectedKeys.includes(key)) {
                    delete next[key];
                  }
                });
                return next;
              });
            },
            getCheckboxProps: (record: any) => ({
              disabled: authorizedList.some(a => a.id === record.id),
            }),
          }}
          dataSource={modalDataSource}
          rowKey="id"
          pagination={{ pageSize: 5, size: 'small' }}
          columns={modalColumns}
        />
      </Modal>
    </Card>
  );
};

export default CreateKnowledgeBase;
