import type { ReactNode } from 'react';
import { Icon } from './Icon';
import { Mascot } from './Mascot';
import './PatientFolder.css';

type PatientFolderProps = {
  /** Chữ trên tab, ví dụ "Hồ sơ BN000123". */
  title: string;
  children: ReactNode;
  icon?: string;
  /** Hiện mèo bên phải, chỉ dùng cho hồ sơ đang khám. */
  withMascot?: boolean;
  testId?: string;
};

/** Khung dáng cặp hồ sơ, dùng cho thông tin gắn với một bệnh nhân. */
export function PatientFolder({ title, children, icon = 'record', withMascot, testId }: PatientFolderProps) {
  return (
    <section className="patient-folder" data-testid={testId}>
      <h2 className="patient-folder-tab">
        <Icon name={icon} />
        {title}
      </h2>
      <div className="patient-folder-body">
        <div className="patient-folder-sheet">{children}</div>
        {withMascot && (
          <div className="patient-folder-mascot">
            <Mascot width={130} />
          </div>
        )}
      </div>
    </section>
  );
}
