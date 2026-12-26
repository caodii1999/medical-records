import type { ReactNode } from 'react';
import doneScene from '../../assets/scenes/scene-done.svg';
import emptyScene from '../../assets/scenes/scene-empty.svg';
import errorScene from '../../assets/scenes/scene-error.svg';
import lockedScene from '../../assets/scenes/scene-locked.svg';
import searchScene from '../../assets/scenes/scene-search.svg';
import './EmptyState.css';

const SCENE_URLS = {
  empty: emptyScene,
  search: searchScene,
  done: doneScene,
  error: errorScene,
  locked: lockedScene,
};

type EmptyStateProps = {
  /**
   * empty: chưa có dữ liệu. search: tìm hoặc lọc không ra. done: hết việc phải làm.
   * error: tải lỗi, mất kết nối. locked: không có quyền.
   */
  kind?: keyof typeof SCENE_URLS;
  title: string;
  description?: string;
  action?: ReactNode;
  testId?: string;
};

export function EmptyState({ kind = 'empty', title, description, action, testId }: EmptyStateProps) {
  return (
    <div className="empty-state" role={kind === 'error' ? 'alert' : undefined} data-testid={testId}>
      <img src={SCENE_URLS[kind]} width={200} height={150} alt="" />
      <p className="empty-state-title">{title}</p>
      {description && <p className="empty-state-description">{description}</p>}
      {action && <div className="empty-state-action">{action}</div>}
    </div>
  );
}
