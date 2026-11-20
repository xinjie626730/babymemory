// ============================================================
// forms/BabySetupPanel.tsx — 宝宝资料设置(简单版)
// 昵称 / 性别 / 出生日期,保存到 store → localStorage
// ============================================================
import { useState } from 'react';
import { useStore } from '../../store/useStore';

export function BabySetupPanel(props: { onClose: () => void; onSave?: (msg: string) => void }) {
  const baby = useStore((s) => s.baby);
  const setBaby = useStore((s) => s.setBaby);

  const [name, setName] = useState(baby.name);
  const [gender, setGender] = useState<'boy' | 'girl'>(baby.gender);
  const [birthday, setBirthday] = useState(baby.birthday);

  function handleSave() {
    if (!name.trim()) {
      props.onSave?.('昵称不能为空');
      return;
    }
    if (!birthday) {
      props.onSave?.('请选择出生日期');
      return;
    }
    // 更新 store
    setBaby({ ...baby, name: name.trim(), gender, birthday });
    props.onSave?.('宝宝资料已保存 🎉');
    props.onClose();
  }

  return (
    <>
      {/* 遮罩 */}
      <div className="absolute inset-0 bg-black/25 backdrop-blur-[2px]" onClick={props.onClose} />

      {/* 面板(置中,居中于父层) */}
      <div className="relative w-[320px] max-w-[92vw] rounded-3xl bg-white p-5 shadow-soft animate-float-in">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold text-warmText">👶 宝宝资料</h2>
          <button onClick={props.onClose} className="w-8 h-8 rounded-full bg-[#F6E6DC] text-warmTextSoft">
            ✕
          </button>
        </div>

        {/* 昵称 */}
        <label className="block text-xs text-warmTextSoft mb-1">昵称</label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="如 小禾禾"
          className="w-full rounded-xl border border-[#EBD8C8] px-3 py-2.5 text-sm text-warmText outline-none focus:border-warmOrange mb-3"
        />

        {/* 性别 */}
        <div className="text-xs text-warmTextSoft mb-1.5">性别</div>
        <div className="flex gap-2 mb-3">
          {(['boy', 'girl'] as const).map((g) => (
            <button
              key={g}
              onClick={() => setGender(g)}
              className={`flex-1 rounded-xl py-2 text-sm transition-colors ${
                gender === g ? 'bg-milkblue text-[#2E6F78] font-medium' : 'bg-[#F6E6DC] text-warmTextSoft'
              }`}
            >
              {g === 'boy' ? '男宝 👦' : '女宝 👧'}
            </button>
          ))}
        </div>

        {/* 出生日期 */}
        <label className="block text-xs text-warmTextSoft mb-1">出生日期</label>
        <input
          type="date"
          value={birthday}
          onChange={(e) => setBirthday(e.target.value)}
          className="w-full rounded-xl border border-[#EBD8C8] px-3 py-2.5 text-sm text-warmText outline-none focus:border-warmOrange mb-4"
        />

        {/* 提示:数据仅存本机 */}
        <div className="text-[11px] text-warmTextSoft mb-4 text-center">
          数据仅保存在本机浏览器,可随时在首页「导出/导入」备份
        </div>

        <button
          onClick={handleSave}
          className="w-full rounded-xl bg-warmOrange py-3 text-white font-semibold shadow-lg active:scale-[0.98] transition-transform"
        >
          保存宝宝资料
        </button>
      </div>
    </>
  );
}