import React from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';

// Personal Space
import PersonalDashboard from '../pages/personal/PersonalDashboard';
import GlobalSearch from '../pages/personal/GlobalSearch';

// Knowledge Base
import KnowledgeBaseList from '../pages/knowledge/KnowledgeBaseList';
import CreateKnowledgeBase from '../pages/knowledge/CreateKnowledgeBase';
import KnowledgeBaseDetail from '../pages/knowledge/KnowledgeBaseDetail';
import ChunkTemplateManage from '../pages/knowledge/ChunkTemplateManage';
import DocumentUpload from '../pages/knowledge/DocumentUpload';
import ChunkPreview from '../pages/knowledge/ChunkPreview';
import RetrievalTest from '../pages/knowledge/RetrievalTest';
import KnowledgeGraph from '../pages/knowledge/KnowledgeGraph';

// Permission
import UserList from '../pages/permission/UserList';
import OrganizationManage from '../pages/permission/OrganizationManage';
import UserGroupList from '../pages/permission/UserGroupList';
import RoleList from '../pages/permission/RoleList';
import AIUserList from '../pages/permission/AIUserList';
import AuditLogList from '../pages/permission/AuditLogList';

// Sharing & Handover
import MyShares from '../pages/sharing/MyShares';
import SharedToMe from '../pages/sharing/SharedToMe';
import HandoverTaskBoard from '../pages/sharing/HandoverTaskBoard';
import HandoverDetail from '../pages/sharing/HandoverDetail';

// Model Management
import ModelProviderList from '../pages/model/ModelProviderList';
import ModelListPage from '../pages/model/ModelList';

// Settings
import Settings from '../pages/settings/Settings';

const router = createBrowserRouter([
  {
    path: '/',
    element: <Navigate to="/personal" replace />,
  },
  {
    path: '/',
    element: <MainLayout />,
    children: [
      // Personal Space
      { path: 'personal', element: <PersonalDashboard /> },
      { path: 'personal/search', element: <GlobalSearch /> },

      // Knowledge Base
      { path: 'knowledge/list', element: <KnowledgeBaseList /> },
      { path: 'knowledge/create', element: <CreateKnowledgeBase /> },
      { path: 'knowledge/detail/:id', element: <KnowledgeBaseDetail /> },
      { path: 'knowledge/templates', element: <ChunkTemplateManage /> },
      { path: 'knowledge/upload/:kbId', element: <DocumentUpload /> },
      { path: 'knowledge/chunk-preview/:docId', element: <ChunkPreview /> },
      { path: 'knowledge/retrieval-test/:kbId', element: <RetrievalTest /> },
      { path: 'knowledge/graph', element: <KnowledgeGraph /> },
      { path: 'knowledge/graph/:kbId', element: <KnowledgeGraph /> },

      // Permission
      { path: 'permission/users', element: <UserList /> },
      { path: 'permission/organizations', element: <OrganizationManage /> },
      { path: 'permission/groups', element: <UserGroupList /> },
      { path: 'permission/roles', element: <RoleList /> },
      { path: 'permission/ai-users', element: <AIUserList /> },
      { path: 'permission/audit', element: <AuditLogList /> },

      // Sharing & Handover
      { path: 'sharing/my-shares', element: <MyShares /> },
      { path: 'sharing/shared-to-me', element: <SharedToMe /> },
      { path: 'sharing/handover', element: <HandoverTaskBoard /> },
      { path: 'sharing/handover/:id', element: <HandoverDetail /> },

      // Model Management
      { path: 'model/providers', element: <ModelProviderList /> },
      { path: 'model/list', element: <ModelListPage /> },

      // Settings
      { path: 'settings', element: <Settings /> },
    ],
  },
]);

export default router;
