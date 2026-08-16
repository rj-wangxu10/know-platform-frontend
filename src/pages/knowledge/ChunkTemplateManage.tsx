import React, { useState } from 'react';
import { Card, Row, Col, Button, Tag, Typography, Space, Modal, Form, Input, Select, InputNumber, Slider, Checkbox, message } from 'antd';
import { PlusOutlined, CopyOutlined, EditOutlined, DeleteOutlined, EyeOutlined } from '@ant-design/icons';
import { chunkTemplates } from '../../mock';

const { Title, Text, Paragraph } = Typography;

const ChunkTemplateManage: React.FC = () => {
  const [modalVisible, setModalVisible] = useState(false);
  const [viewTemplate, setViewTemplate] = useState<any>(null);

  const presetTemplates = chunkTemplates.filter(t => t.type === 'preset');
  const customTemplates = chunkTemplates.filter(t => t.type === 'custom');

  const TemplateCard: React.FC<{ template: any; isCustom?: boolean }> = ({ template, isCustom }) => (
    <Card
      size="small"
      hoverable
      style={{ height: '100%' }}
      actions={isCustom ? [
        <EyeOutlined key="view" onClick={() => setViewTemplate(template)} />,
        <EditOutlined key="edit" />,
        <DeleteOutlined key="delete" />,
      ] : [
        <EyeOutlined key="view" onClick={() => setViewTemplate(template)} />,
        <CopyOutlined key="clone" onClick={() => { setModalVisible(true); message.info(`克隆模板: ${template.name}`); }} />,
      ]}
    >
      <Card.Meta
        avatar={<span style={{ fontSize: 32 }}>{template.icon}</span>}
        title={<Space>{template.name}{isCustom && <Tag color="green">自定义</Tag>}</Space>}
        description={
          <div>
            <Text type="secondary" style={{ fontSize: 12 }}>{template.description}</Text>
            <br />
            <Space size={4} style={{ marginTop: 4 }}>
              {template.applicableFormats?.map((f: string) => (
                <Tag key={f} style={{ fontSize: 10 }}>{f}</Tag>
              ))}
            </Space>
            <br />
            <Text type="secondary" style={{ fontSize: 11 }}>使用 {template.usageCount} 次</Text>
          </div>
        }
      />
    </Card>
  );

  return (
    <div>
      <Row justify="space-between" align="middle" style={{ marginBottom: 16 }}>
        <Col>
          <Title level={4}>切块模板管理</Title>
        </Col>
        <Col>
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalVisible(true)}>新建自定义模板</Button>
        </Col>
      </Row>

      <Card title="系统预设模板" style={{ marginBottom: 16 }}>
        <Row gutter={[16, 16]}>
          {presetTemplates.map(t => (
            <Col xs={24} sm={12} md={8} lg={6} key={t.id}>
              <TemplateCard template={t} />
            </Col>
          ))}
        </Row>
      </Card>

      <Card title="自定义模板">
        <Row gutter={[16, 16]}>
          {customTemplates.map(t => (
            <Col xs={24} sm={12} md={8} lg={6} key={t.id}>
              <TemplateCard template={t} isCustom />
            </Col>
          ))}
        </Row>
      </Card>

      {/* View Template Modal */}
      <Modal
        title={viewTemplate ? `${viewTemplate.icon} ${viewTemplate.name}` : ''}
        open={!!viewTemplate}
        onCancel={() => setViewTemplate(null)}
        footer={[<Button key="close" onClick={() => setViewTemplate(null)}>关闭</Button>]}
        width={600}
      >
        {viewTemplate && (
          <div>
            <Paragraph type="secondary">{viewTemplate.description}</Paragraph>
            <Card title="配置参数" size="small">
              <p><Text strong>分块Token数:</Text> {viewTemplate.config?.chunkTokenNum || 512}</p>
              <p><Text strong>分隔符:</Text> {viewTemplate.config?.delimiter?.join(', ') || '\\n'}</p>
              <p><Text strong>布局识别:</Text> {viewTemplate.config?.layoutRecognize || 'DeepDOC'}</p>
              <p><Text strong>自动关键词:</Text> {viewTemplate.config?.autoKeywords ? `是 (${viewTemplate.config.autoKeywords}个)` : '否'}</p>
              <p><Text strong>自动问题:</Text> {viewTemplate.config?.autoQuestions ? `是 (${viewTemplate.config.autoQuestions}个)` : '否'}</p>
              <p><Text strong>RAPTOR:</Text> {viewTemplate.config?.raptor ? '是' : '否'}</p>
              <p><Text strong>知识图谱:</Text> {viewTemplate.config?.knowledgeGraph ? '是' : '否'}</p>
            </Card>
          </div>
        )}
      </Modal>

      {/* Create/Edit Modal */}
      <Modal
        title="新建自定义切块模板"
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        onOk={() => { setModalVisible(false); message.success('模板创建成功！'); }}
        width={600}
      >
        <Form layout="vertical">
          <Form.Item label="模板名称" name="name" rules={[{ required: true }]}>
            <Input placeholder="我的自定义模板" />
          </Form.Item>
          <Form.Item label="描述" name="description">
            <Input.TextArea rows={2} placeholder="模板描述..." />
          </Form.Item>
          <Form.Item label="基于预设" name="basedOn">
            <Select placeholder="选择基础预设模板" allowClear>
              {presetTemplates.map(t => (
                <Select.Option key={t.id} value={t.id}>{t.icon} {t.name}</Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item label="适用格式" name="applicableFormats">
            <Select mode="multiple" defaultValue={['PDF', 'DOCX']}>
              <Select.Option value="PDF">PDF</Select.Option>
              <Select.Option value="DOCX">DOCX</Select.Option>
              <Select.Option value="PPT">PPT</Select.Option>
              <Select.Option value="XLSX">XLSX</Select.Option>
              <Select.Option value="TXT">TXT</Select.Option>
              <Select.Option value="MD">Markdown</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item label="分块Token数" name="chunkTokenNum">
            <Row>
              <Col span={16}><Slider min={128} max={2048} defaultValue={512} /></Col>
              <Col span={8}><InputNumber defaultValue={512} min={128} max={2048} style={{ width: '100%' }} /></Col>
            </Row>
          </Form.Item>
          <Form.Item label="分隔符" name="delimiter">
            <Select mode="tags" defaultValue={['\\n']} />
          </Form.Item>
          <Form.Item label="布局识别引擎" name="layoutRecognize">
            <Select defaultValue="DeepDOC">
              <Select.Option value="DeepDOC">DeepDOC</Select.Option>
              <Select.Option value="Mineru">Mineru</Select.Option>
              <Select.Option value="Docling">Docling</Select.Option>
            </Select>
          </Form.Item>
          <Space direction="vertical">
            <Checkbox>自动关键词提取</Checkbox>
            <Checkbox>自动问题提取</Checkbox>
            <Checkbox>RAPTOR 递归抽象处理</Checkbox>
            <Checkbox defaultChecked>知识图谱构建</Checkbox>
          </Space>
        </Form>
      </Modal>
    </div>
  );
};

export default ChunkTemplateManage;
