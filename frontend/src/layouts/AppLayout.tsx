import { useState } from 'react';
import { NavLink, Outlet } from 'react-router';
import logo from '../assets/mascot/logo.svg';
import { ApiError } from '../api/client';
import { Avatar, Button, Icon, Toast } from '../components/ui';
import type { AvatarType } from '../components/ui';
import { useAuth } from '../hooks/useAuth';
import { hasPermission } from '../hooks/usePermission';
import { routeTable } from '../routes/routeTable';
import './AppLayout.css';

// [CẦN XÁC NHẬN VỚI BE: mã vai trò trong bảng roles]
const ROLE_AVATAR: Record<string, AvatarType> = {
  receptionist: 'le-tan',
  doctor: 'bac-si-nam',
  admin: 'quan-tri-vien',
};

export function AppLayout() {
  const { user, signOut } = useAuth();
  const [error, setError] = useState<string>();
  if (!user) return null;

  const menu = routeTable.filter((route) => route.group && hasPermission(user.permissions, route.permission));
  const groups = [...new Set(menu.map((route) => route.group))];
  const role = user.roles[0];

  async function handleSignOut() {
    try {
      await signOut();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'Không đăng xuất được, vui lòng thử lại.');
    }
  }

  return (
    <div className="app-layout">
      <aside className="app-layout-sidebar">
        <div className="app-layout-brand">
          <img src={logo} width={36} height={36} alt="" />
          <div className="app-layout-brand-text">
            <strong>Bệnh án</strong>
            <span>Phòng khám đa khoa</span>
          </div>
        </div>
        <nav aria-label="Menu chính">
          {groups.map((group) => (
            <div key={group} className="app-layout-group">
              <p className="app-layout-group-name">{group}</p>
              <ul>
                {menu
                  .filter((route) => route.group === group)
                  .map((route) => (
                    <li key={route.path}>
                      <NavLink
                        to={`/${route.path}`}
                        end
                        className="app-layout-link"
                        title={route.label}
                        data-testid={`menu-${route.path.replaceAll('/', '-')}`}
                      >
                        {({ isActive }) => (
                          <>
                            {route.icon && <Icon name={isActive ? `${route.icon}-solid` : route.icon} size={24} />}
                            <span className="app-layout-link-text">{route.label}</span>
                          </>
                        )}
                      </NavLink>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </nav>
      </aside>

      <div className="app-layout-main">
        <header className="app-layout-header">
          <Avatar type={ROLE_AVATAR[role?.code ?? ''] ?? 'nam'} size={40} />
          <div className="app-layout-user" data-testid="current-user">
            <strong>{user.full_name}</strong>
            <span>{user.roles.map((item) => item.name).join(', ')}</span>
          </div>
          <Button variant="ghost" size="sm" onClick={handleSignOut} testId="logout">
            Đăng xuất
          </Button>
        </header>
        <main className="app-layout-content">
          <Outlet />
        </main>
      </div>

      {error && (
        <Toast variant="danger" onClose={() => setError(undefined)} testId="toast-error">
          {error}
        </Toast>
      )}
    </div>
  );
}
