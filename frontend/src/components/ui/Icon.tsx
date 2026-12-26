import './Icon.css';

const ICON_URLS = import.meta.glob<string>('../../assets/icons/icon-*.svg', {
  eager: true,
  query: '?url',
  import: 'default',
});

type IconProps = {
  /** Tên file trong assets/icons, bỏ "icon-" và ".svg". Dạng đặc thêm "-solid". */
  name: string;
  size?: number;
};

/** Icon một màu, tự lấy màu chữ của phần tử bao ngoài. Chỉ để trang trí nên ẩn với trình đọc màn hình. */
export function Icon({ name, size = 20 }: IconProps) {
  const url = ICON_URLS[`../../assets/icons/icon-${name}.svg`];
  return (
    <span className="icon" aria-hidden="true" style={{ width: size, height: size, maskImage: `url("${url}")` }} />
  );
}
