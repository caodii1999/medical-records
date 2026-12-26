const AVATAR_URLS = import.meta.glob<string>('../../assets/avatars/avatar-*.svg', {
  eager: true,
  query: '?url',
  import: 'default',
});

export type AvatarType =
  'le-tan' | 'bac-si-nam' | 'bac-si-nu' | 'quan-tri-vien' | 'nu' | 'nam' | 'cao-tuoi' | 'tre-em';

type AvatarProps = {
  type: AvatarType;
  size?: number;
};

/** Chỉ để trang trí: luôn đặt cạnh họ tên và mã, không dùng để nhận diện bệnh nhân. */
export function Avatar({ type, size = 36 }: AvatarProps) {
  return <img src={AVATAR_URLS[`../../assets/avatars/avatar-${type}.svg`]} width={size} height={size} alt="" />;
}
