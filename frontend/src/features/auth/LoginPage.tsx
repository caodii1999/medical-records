import { useState } from 'react';
import type { FormEvent } from 'react';
import { Navigate } from 'react-router';
import { ApiError } from '../../api/client';
import logo from '../../assets/mascot/logo.svg';
import { Alert, Button, Icon, Input, Mascot } from '../../components/ui';
import { useAuth } from '../../hooks/useAuth';
import './LoginPage.css';

const FEATURES = [
  { icon: 'calendar', text: 'Tiếp nhận và lịch hẹn' },
  { icon: 'record', text: 'Khám bệnh và bệnh án' },
  { icon: 'dispense', text: 'Thu phí và cấp phát thuốc' },
];

export function LoginPage() {
  const { user, signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<ApiError>();
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Đăng nhập xong (hoặc đã đăng nhập từ trước) thì vào màn hình đầu tiên được phép.
  if (user) return <Navigate to="/" replace />;

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(undefined);
    setIsSubmitting(true);
    try {
      await signIn({ email, password });
    } catch (caught) {
      if (!(caught instanceof ApiError)) throw caught;
      setError(caught);
      setIsSubmitting(false);
    }
  }

  // Sai email hoặc mật khẩu (422) hiện dưới ô nhập, lỗi khác hiện thành thông báo.
  const isInputError = error?.status === 422;
  const emailError = isInputError ? (error.fieldErrors?.email?.[0] ?? error.message) : undefined;

  return (
    <div className="login-page">
      <div className="login-page-brand">
        <div className="login-page-logo">
          <img src={logo} width={44} height={44} alt="" />
          <div>
            <strong>Bệnh án</strong>
            <span>Phòng khám đa khoa</span>
          </div>
        </div>
        <p className="login-page-slogan">
          Mỗi lượt khám,
          <br />
          một hồ sơ trọn vẹn.
        </p>
        <ul className="login-page-features">
          {FEATURES.map((feature) => (
            <li key={feature.icon}>
              <span className="login-page-feature-icon">
                <Icon name={feature.icon} size={24} />
              </span>
              {feature.text}
            </li>
          ))}
        </ul>
        <div className="login-page-mascot">
          <Mascot width={400} />
        </div>
      </div>

      <main className="login-page-main">
        <form className="login-page-form" onSubmit={handleSubmit}>
          <div>
            <h1>Đăng nhập</h1>
            <p className="login-page-hint">Dùng tài khoản phòng khám cấp cho bạn.</p>
          </div>
          {error && !isInputError && (
            <Alert variant="danger" testId="login-error">
              {error.message}
            </Alert>
          )}
          <Input
            label="Email"
            type="email"
            name="email"
            autoComplete="username"
            placeholder="ten@phongkham.vn"
            value={email}
            onChange={setEmail}
            error={emailError}
            testId="login-form-email"
          />
          <Input
            label="Mật khẩu"
            type="password"
            name="password"
            autoComplete="current-password"
            placeholder="Nhập mật khẩu"
            value={password}
            onChange={setPassword}
            error={error?.fieldErrors?.password?.[0]}
            testId="login-form-password"
          />
          <Button type="submit" size="lg" fullWidth disabled={isSubmitting} testId="login-form-submit">
            {isSubmitting ? 'Đang đăng nhập...' : 'Đăng nhập'}
          </Button>
          <p className="login-page-hint">Quên mật khẩu? Liên hệ quản trị viên để được cấp lại.</p>
        </form>
      </main>
    </div>
  );
}
