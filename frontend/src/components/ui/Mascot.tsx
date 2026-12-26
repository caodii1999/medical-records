import cheering from '../../assets/mascot/mascot-an-mung.svg';
import greeting from '../../assets/mascot/mascot-chao.svg';
import worried from '../../assets/mascot/mascot-lo-lang.svg';
import standing from '../../assets/mascot/mascot-mac-dinh.svg';
import sleeping from '../../assets/mascot/mascot-ngu.svg';

const MASCOT_URLS = { standing, greeting, cheering, worried, sleeping };

type MascotProps = {
  mood?: keyof typeof MASCOT_URLS;
  width?: number;
};

/** Mèo bác sĩ. Không đặt cạnh cảnh báo dị ứng, khóa bệnh án, thu tiền, trang in. */
export function Mascot({ mood = 'standing', width = 120 }: MascotProps) {
  return <img src={MASCOT_URLS[mood]} width={width} height={Math.round((width * 260) / 240)} alt="" />;
}
