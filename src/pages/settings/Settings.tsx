import React from 'react';
import { Card, Tabs, Form, Input, Button, Switch, Select, InputNumber, Typography, Row, Col, Divider, message, Tag, Space, Slider } from 'antd';
import { SaveOutlined, BellOutlined, SafetyOutlined, CloudOutlined, DatabaseOutlined, AppstoreOutlined } from '@ant-design/icons';
import CategoryManage from './CategoryManage';

const { Title, Text } = Typography;
const { TextArea } = Input;

const Settings: React.FC = () => {
  return (
    <div>
      <Title level={4} style={{ marginBottom: 16 }}>系统设置</Title>

      <Card>
        <Tabs items={[
          {
            key: 'general',
            label: <Space><DatabaseOutlined />基本设置</Space>,
            children: (
              <Form layout="vertical" style={{ maxWidth: 600 }}>
                <Form.Item label="平台名称" name="platformName"><Input defaultValue="企业知识管理平台" /></Form.Item>
                <Form.Item label="平台Logo" name="logo"><Input placeholder="上传Logo" /></Form.Item>
                <Form.Item label="默认语言" name="language">
                  <Select defaultValue="zh" style={{ width: 200 }}>
                    <Select.Option value="zh">中文</Select.Option>
                    <Select.Option value="en">English</Select.Option>
                  </Select>
                </Form.Item>
                <Form.Item label="默认时区" name="timezone">
                  <Select defaultValue="Asia/Shanghai" style={{ width: 200 }}>
                    <Select.Option value="Asia/Shanghai">Asia/Shanghai (UTC+8)</Select.Option>
                    <Select.Option value="UTC">UTC</Select.Option>
                  </Select>
                </Form.Item>
                <Form.Item label="文件存储路径" name="storagePath"><Input defaultValue="/data/knowledge-platform/files" /></Form.Item>
                <Form.Item label="向量数据库" name="vectorDb">
                  <Select defaultValue="milvus" style={{ width: 200 }}>
                    <Select.Option value="milvus">Milvus</Select.Option>
                    <Select.Option value="qdrant">Qdrant</Select.Option>
                    <Select.Option value="chroma">Chroma</Select.Option>
                  </Select>
                </Form.Item>
                <Button type="primary" icon={<SaveOutlined />} onClick={() => message.success('保存成功')}>保存</Button>
              </Form>
            ),
          },
          {
            key: 'upload',
            label: <Space><CloudOutlined />上传设置</Space>,
            children: (
              <Form layout="vertical" style={{ maxWidth: 600 }}>
                <Form.Item label="最大文件大小 (MB)" name="maxFileSize"><InputNumber defaultValue={100} min={1} max={2048} style={{ width: 200 }} /></Form.Item>
                <Form.Item label="允许的文件格式" name="allowedFormats">
                  <Select mode="multiple" defaultValue={['PDF', 'DOCX', 'XLSX', 'PPT', 'TXT', 'MD', 'PNG', 'JPG', 'MP4']}>
                    <Select.Option value="PDF">PDF</Select.Option>
                    <Select.Option value="DOCX">DOCX</Select.Option>
                    <Select.Option value="XLSX">XLSX</Select.Option>
                    <Select.Option value="PPT">PPT</Select.Option>
                    <Select.Option value="TXT">TXT</Select.Option>
                    <Select.Option value="MD">Markdown</Select.Option>
                    <Select.Option value="PNG">PNG</Select.Option>
                    <Select.Option value="JPG">JPG</Select.Option>
                    <Select.Option value="MP4">MP4</Select.Option>
                  </Select>
                </Form.Item>
                <Form.Item label="分块上传阈值 (MB)" name="chunkThreshold"><InputNumber defaultValue={10} min={1} style={{ width: 200 }} /></Form.Item>
                <Form.Item label="并发上传数" name="concurrentUploads"><InputNumber defaultValue={3} min={1} max={10} style={{ width: 200 }} /></Form.Item>
                <Form.Item label="自动解析" name="autoParse" valuePropName="checked"><Switch defaultChecked /></Form.Item>
                <Form.Item label="OCR引擎" name="ocrEngine">
                  <Select defaultValue="DeepDOC" style={{ width: 200 }}>
                    <Select.Option value="DeepDOC">DeepDOC</Select.Option>
                    <Select.Option value="PaddleOCR">PaddleOCR</Select.Option>
                    <Select.Option value="Tesseract">Tesseract</Select.Option>
                  </Select>
                </Form.Item>
                <Button type="primary" icon={<SaveOutlined />} onClick={() => message.success('保存成功')}>保存</Button>
              </Form>
            ),
          },
          {
            key: 'security',
            label: <Space><SafetyOutlined />安全设置</Space>,
            children: (
              <Form layout="vertical" style={{ maxWidth: 600 }}>
                <Form.Item label="密码最小长度" name="minPasswordLength"><InputNumber defaultValue={8} min={6} max={32} style={{ width: 200 }} /></Form.Item>
                <Form.Item label="密码复杂度" name="passwordComplexity">
                  <Select mode="multiple" defaultValue={['uppercase', 'lowercase', 'number', 'special']}>
                    <Select.Option value="uppercase">大写字母</Select.Option>
                    <Select.Option value="lowercase">小写字母</Select.Option>
                    <Select.Option value="number">数字</Select.Option>
                    <Select.Option value="special">特殊字符</Select.Option>
                  </Select>
                </Form.Item>
                <Form.Item label="密码过期天数" name="passwordExpiry"><InputNumber defaultValue={90} min={0} max={365} style={{ width: 200 }} /></Form.Item>
                <Form.Item label="登录失败锁定次数" name="maxLoginAttempts"><InputNumber defaultValue={5} min={3} max={10} style={{ width: 200 }} /></Form.Item>
                <Form.Item label="会话超时(分钟)" name="sessionTimeout"><InputNumber defaultValue={30} min={5} max={1440} style={{ width: 200 }} /></Form.Item>
                <Form.Item label="启用双因素认证" name="twoFactorAuth" valuePropName="checked"><Switch /></Form.Item>
                <Form.Item label="IP白名单" name="ipWhitelist"><TextArea rows={3} placeholder="每行一个IP地址或CIDR" /></Form.Item>
                <Form.Item label="审计日志保留天数" name="auditLogRetention"><InputNumber defaultValue={365} min={30} max={3650} style={{ width: 200 }} /></Form.Item>
                <Button type="primary" icon={<SaveOutlined />} onClick={() => message.success('保存成功')}>保存</Button>
              </Form>
            ),
          },
          {
            key: 'notification',
            label: <Space><BellOutlined />通知设置</Space>,
            children: (
              <Form layout="vertical" style={{ maxWidth: 600 }}>
                <Title level={5}>邮件通知</Title>
                <Form.Item label="SMTP服务器" name="smtpServer"><Input placeholder="smtp.company.com" /></Form.Item>
                <Form.Item label="SMTP端口" name="smtpPort"><InputNumber defaultValue={465} style={{ width: 200 }} /></Form.Item>
                <Form.Item label="发件邮箱" name="senderEmail"><Input placeholder="noreply@company.com" /></Form.Item>
                <Form.Item label="启用SSL" name="smtpSSL" valuePropName="checked"><Switch defaultChecked /></Form.Item>
                <Divider />
                <Title level={5}>通知事件</Title>
                <Form.Item name="notifyShare">
                  <Space direction="vertical">
                    <Switch defaultChecked /> <Text>知识分享通知</Text>
                  </Space>
                </Form.Item>
                <Form.Item name="notifyHandover">
                  <Space direction="vertical">
                    <Switch defaultChecked /> <Text>交接任务通知</Text>
                  </Space>
                </Form.Item>
                <Form.Item name="notifyPermission">
                  <Space direction="vertical">
                    <Switch defaultChecked /> <Text>权限变更通知</Text>
                  </Space>
                </Form.Item>
                <Form.Item name="notifyExpiring">
                  <Space direction="vertical">
                    <Switch defaultChecked /> <Text>分享即将过期通知</Text>
                  </Space>
                </Form.Item>
                <Button type="primary" icon={<SaveOutlined />} onClick={() => message.success('保存成功')}>保存</Button>
              </Form>
            ),
          },
          {
            key: 'category',
            label: <Space><AppstoreOutlined />分类管理</Space>,
            children: <CategoryManage />,
          },
          {
            key: 'advanced',
            label: <Space><DatabaseOutlined />高级设置</Space>,
            children: (
              <Form layout="vertical" style={{ maxWidth: 600 }}>
                <Form.Item label="向量索引类型" name="vectorIndexType">
                  <Select defaultValue="hnsw" style={{ width: 200 }}>
                    <Select.Option value="hnsw">HNSW</Select.Option>
                    <Select.Option value="ivf">IVF</Select.Option>
                    <Select.Option value="flat">FLAT</Select.Option>
                  </Select>
                </Form.Item>
                <Form.Item label="HNSW M参数" name="hnswM"><InputNumber defaultValue={16} min={4} max={64} style={{ width: 200 }} /></Form.Item>
                <Form.Item label="HNSW efConstruction" name="hnswEfConstruction"><InputNumber defaultValue={200} min={100} max={500} style={{ width: 200 }} /></Form.Item>
                <Form.Item label="HNSW efSearch" name="hnswEfSearch"><InputNumber defaultValue={64} min={16} max={256} style={{ width: 200 }} /></Form.Item>
                <Divider />
                <Form.Item label="检索默认Top K" name="defaultTopK"><InputNumber defaultValue={5} min={1} max={50} style={{ width: 200 }} /></Form.Item>
                <Form.Item label="默认相似度阈值" name="defaultThreshold">
                  <Row>
                    <Col span={16}><Slider min={0} max={1} step={0.05} defaultValue={0.5} /></Col>
                    <Col span={8}><InputNumber defaultValue={0.5} min={0} max={1} step={0.05} style={{ width: '100%' }} /></Col>
                  </Row>
                </Form.Item>
                <Form.Item label="重排序启用" name="enableReranker" valuePropName="checked"><Switch defaultChecked /></Form.Item>
                <Divider />
                <Title level={5}>缓存设置</Title>
                <Form.Item label="启用检索缓存" name="enableCache" valuePropName="checked"><Switch defaultChecked /></Form.Item>
                <Form.Item label="缓存大小 (MB)" name="cacheSize"><InputNumber defaultValue={512} min={128} max={4096} style={{ width: 200 }} /></Form.Item>
                <Form.Item label="缓存过期时间 (秒)" name="cacheTTL"><InputNumber defaultValue={3600} min={60} style={{ width: 200 }} /></Form.Item>
                <Button type="primary" icon={<SaveOutlined />} onClick={() => message.success('保存成功')}>保存</Button>
              </Form>
            ),
          },
        ]} />
      </Card>
    </div>
  );
};

export default Settings;
