import React, { useMemo, useState } from 'react';
import { Check, Minus, Plus, X } from 'lucide-react';
import { ITEMS, computeItemsPoints, computeRemainderHints } from '../../data/items';
import { formatPoints, money } from '../../utils/formatters';
import { getIconUrl } from '../../assets/assetPaths';

export function ReportModal({ initial, existingReports = [], currentUser = null, onClose, onSave, onWarn }) {
  const initialActiveKeys = useMemo(() => {
    const keys = Object.entries(initial?.items || {})
      .filter(([, v]) => Number(v) > 0)
      .map(([k]) => k);
    if (Number(initial?.cash) > 0) keys.push('cash');
    return keys;
  }, [initial]);

  const [mode, setMode] = useState(() =>
    initial && initialActiveKeys.length > 1
      ? 'multi'
      : initial
        ? initialActiveKeys.length === 1
          ? 'single'
          : 'multi'
        : 'multi'
  );
  const [singleKey, setSingleKey] = useState(() => initialActiveKeys[0] || 'flower');
  const [singleAmount, setSingleAmount] = useState(() => {
    if (!initialActiveKeys[0]) return '';
    return initialActiveKeys[0] === 'cash'
      ? String(initial?.cash || '')
      : String(initial?.items?.[initialActiveKeys[0]] || '');
  });

  const [selected, setSelected] = useState(() => new Set(initialActiveKeys));
  const [values, setValues] = useState(() => {
    const base = {};
    for (const [k, v] of Object.entries(initial?.items || {})) {
      if (Number(v) > 0) base[k] = String(v);
    }
    if (Number(initial?.cash) > 0) base.cash = String(initial.cash);
    return base;
  });
  const [note, setNote] = useState(initial?.note || '');

  const switchMode = nextMode => {
    if (nextMode === mode) return;
    if (nextMode === 'single') {
      const firstActive =
        Array.from(selected).find(k => Number(values[k]) > 0) ||
        Array.from(selected)[0] ||
        singleKey;
      setSingleKey(firstActive);
      setSingleAmount(values[firstActive] || '');
    } else if (Number(singleAmount) > 0) {
      setSelected(prev => new Set([...prev, singleKey]));
      setValues(prev => ({ ...prev, [singleKey]: String(singleAmount) }));
    }
    setMode(nextMode);
  };

  const toggleMultiKey = key => {
    setSelected(prev => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const updateMultiValue = (key, rawVal) => {
    const clean = rawVal === '' ? '' : String(Math.max(0, Number(rawVal) || 0));
    setValues(prev => ({ ...prev, [key]: clean }));
    setSelected(prev => {
      const next = new Set(prev);
      if (Number(clean) > 0) next.add(key);
      return next;
    });
  };

  const stepMulti = (key, delta) => {
    const cur = Number(values[key]) || 0;
    const nextVal = Math.max(0, cur + delta);
    updateMultiValue(key, nextVal === 0 ? '' : String(nextVal));
    if (nextVal === 0) {
      setSelected(prev => {
        const next = new Set(prev);
        next.delete(key);
        return next;
      });
    }
  };

  const activeSummary = useMemo(() => {
    if (mode === 'single') {
      const num = Number(singleAmount) || 0;
      if (num <= 0) return [];
      const item = ITEMS.find(i => i.key === singleKey);
      return item ? [{ ...item, qty: num }] : [];
    }
    return ITEMS.filter(i => selected.has(i.key) && Number(values[i.key]) > 0).map(i => ({
      ...i,
      qty: Number(values[i.key])
    }));
  }, [mode, singleKey, singleAmount, selected, values]);

  const { previewPoints, remainderHints } = useMemo(() => {
    const newItems = {};
    for (const entry of activeSummary) {
      if (entry.key !== 'cash') newItems[entry.key] = entry.qty;
    }

    const ownerMomo = String(initial?.igId || currentUser?.igId || '').trim().toLowerCase();
    const ownerId = initial?.userId || currentUser?.id;

    const priorItems = {};
    for (const r of existingReports) {
      if (initial && r.id === initial.id) continue;
      const rMomo = String(r.igId || '').trim().toLowerCase();
      if ((ownerMomo && rMomo === ownerMomo) || (ownerId && Number(r.userId) === Number(ownerId))) {
        for (const [k, v] of Object.entries(r.items || {})) {
          const q = Number(v) || 0;
          if (q > 0) priorItems[k] = (priorItems[k] || 0) + q;
        }
      }
    }

    const combined = { ...priorItems };
    for (const [k, v] of Object.entries(newItems)) {
      combined[k] = (combined[k] || 0) + v;
    }

    const gained = Math.max(0, computeItemsPoints(combined) - computeItemsPoints(priorItems));
    const hints = computeRemainderHints(combined).filter(h => (newItems[h.key] || 0) > 0);
    return { previewPoints: gained, remainderHints: hints };
  }, [activeSummary, existingReports, initial, currentUser]);

  const handleSubmit = e => {
    e.preventDefault();
    if (activeSummary.length === 0) {
      onWarn?.('Vui lòng chọn và nhập số lượng lớn hơn 0 cho ít nhất 1 mục.');
      return;
    }
    const itemsPayload = {};
    let cashPayload = 0;
    for (const entry of activeSummary) {
      if (entry.key === 'cash') cashPayload = entry.qty;
      else itemsPayload[entry.key] = entry.qty;
    }
    onSave({
      items: itemsPayload,
      cash: cashPayload,
      note,
      status: initial?.status || 'Approved'
    });
  };

  const singleItemObj = ITEMS.find(i => i.key === singleKey) || ITEMS[0];
  const quickPresets = singleKey === 'cash' ? [100000, 500000, 1000000, 5000000] : [10, 50, 100, 500];

  return (
    <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && onClose()}>
      <form className="modal report-modal-v2" onSubmit={handleSubmit}>
        <div className="modal-head">
          <div>
            <span className="eyebrow">CONTRIBUTION FORM</span>
            <h2>{initial ? 'Chỉnh Sửa Báo Cáo Cống Hiến' : 'Thêm Báo Cáo Cống Hiến'}</h2>
          </div>
          <button type="button" className="icon-btn" onClick={onClose}><X size={18} /></button>
        </div>

        <div className="report-mode-bar">
          <div className="mode-tabs">
            <button
              type="button"
              className={'mode-tab ' + (mode === 'single' ? 'active' : '')}
              onClick={() => switchMode('single')}
            >
              🎯 Báo cáo 1 loại
            </button>
            <button
              type="button"
              className={'mode-tab ' + (mode === 'multi' ? 'active' : '')}
              onClick={() => switchMode('multi')}
            >
              📦 Báo cáo nhiều loại
            </button>
          </div>

          {mode === 'multi' && (
            <div className="multi-quick-actions">
              <button type="button" onClick={() => setSelected(new Set(ITEMS.map(i => i.key)))}>
                Chọn tất cả
              </button>
              <button type="button" onClick={() => { setSelected(new Set()); setValues({}); }}>
                Xóa chọn
              </button>
            </div>
          )}
        </div>

        {mode === 'single' ? (
          <div className="single-mode-body">
            <p className="modal-desc">Chọn 1 loại tài nguyên hoặc Tiền IG bạn muốn đóng góp rồi nhập số lượng bên dưới.</p>
            <div className="single-picker-grid">
              {ITEMS.map(it => {
                const isPicked = singleKey === it.key;
                return (
                  <button
                    key={it.key}
                    type="button"
                    className={'single-pick-tile ' + (isPicked ? 'picked' : '')}
                    onClick={() => setSingleKey(it.key)}
                  >
                    {isPicked && <span className="pick-check"><Check size={11} /></span>}
                    <img src={getIconUrl(it.asset)} alt="" />
                    <b>{it.name}</b>
                    {it.rateLabel && <small className="rate-hint">{it.rateLabel}</small>}
                  </button>
                );
              })}
            </div>

            <div className="single-qty-box">
              <div className="single-selected-info">
                <img src={getIconUrl(singleItemObj.asset)} alt="" />
                <div>
                  <small>ĐANG CHỌN ĐÓNG GÓP</small>
                  <b>{singleItemObj.name}</b>
                </div>
              </div>

              <div className="single-stepper-wrap">
                <div className="stepper-control large">
                  <button
                    type="button"
                    onClick={() => {
                      const step = singleKey === 'cash' ? 100000 : 10;
                      const next = Math.max(0, (Number(singleAmount) || 0) - step);
                      setSingleAmount(next === 0 ? '' : String(next));
                    }}
                  >
                    <Minus size={15} />
                  </button>
                  <input
                    type="number"
                    min="0"
                    value={singleAmount}
                    onChange={e => setSingleAmount(e.target.value)}
                    placeholder={singleKey === 'cash' ? 'Nhập số tiền IG...' : 'Nhập số lượng...'}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const step = singleKey === 'cash' ? 100000 : 10;
                      setSingleAmount(String((Number(singleAmount) || 0) + step));
                    }}
                  >
                    <Plus size={15} />
                  </button>
                </div>

                <div className="quick-add-chips">
                  {quickPresets.map(amt => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setSingleAmount(String((Number(singleAmount) || 0) + amt))}
                    >
                      +{singleKey === 'cash' ? '$' + money(amt) : money(amt)}
                    </button>
                  ))}
                  <button type="button" className="reset-chip" onClick={() => setSingleAmount('')}>Đặt lại</button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="multi-mode-body">
            <p className="modal-desc">Tick chọn 1 hoặc nhiều mục muốn báo cáo (hoặc gõ trực tiếp số lượng, hệ thống tự động chọn mục đó).</p>
            <div className="multi-select-grid">
              {ITEMS.map(it => {
                const isChecked = selected.has(it.key);
                const step = it.key === 'cash' ? 100000 : 10;
                return (
                  <div
                    key={it.key}
                    className={`multi-item-card ${isChecked ? 'checked' : ''} ${it.key === 'cash' ? 'cash-wide' : ''}`}
                  >
                    <button
                      type="button"
                      className="multi-item-toggle"
                      onClick={() => toggleMultiKey(it.key)}
                    >
                      <span className={'custom-check ' + (isChecked ? 'on' : '')}>
                        {isChecked && <Check size={11} />}
                      </span>
                      <img src={getIconUrl(it.asset)} alt="" />
                      <div className="multi-item-name-col">
                        <b>{it.name}</b>
                        {it.rateLabel && <small className="rate-hint">{it.rateLabel}</small>}
                      </div>
                    </button>

                    <div className="stepper-control">
                      <button type="button" onClick={() => stepMulti(it.key, -step)} aria-label="Giảm">
                        <Minus size={13} />
                      </button>
                      <input
                        type="number"
                        min="0"
                        value={values[it.key] || ''}
                        onFocus={() => setSelected(prev => new Set([...prev, it.key]))}
                        onChange={e => updateMultiValue(it.key, e.target.value)}
                        placeholder="0"
                      />
                      <button type="button" onClick={() => stepMulti(it.key, step)} aria-label="Tăng">
                        <Plus size={13} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <label className="field-label">Ghi chú (không bắt buộc)</label>
        <textarea
          className="text-input"
          rows="2"
          value={note}
          onChange={e => setNote(e.target.value)}
          placeholder="Ghi chú thêm về đợt cống hiến..."
        />

        <div className="report-summary-bar">
          <div className="summary-label">
            Tóm tắt ({activeSummary.length} loại · <b className="gold-text">+{formatPoints(previewPoints)} điểm</b>):
          </div>
          <div className="summary-chips">
            {activeSummary.length === 0 ? (
              <span className="summary-empty">Chưa có mục nào lớn hơn 0</span>
            ) : (
              activeSummary.map(s => (
                <span key={s.key} className="summary-chip">
                  <img src={getIconUrl(s.asset)} alt="" />
                  <b>{s.key === 'cash' ? '$ ' + money(s.qty) : money(s.qty)}</b>
                </span>
              ))
            )}
          </div>
          {remainderHints.length > 0 && (
            <div className="remainder-hint-line">
              {remainderHints.map(h => (
                <span key={h.key}>
                  Đang giữ lại <b>{h.remainder}/{h.bundleSize}</b> {h.name} (cần thêm <b>{h.needed}</b> để lên +1đ)
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="modal-actions">
          <button type="button" className="btn btn-outline" onClick={onClose}>Hủy</button>
          <button className="btn btn-primary">
            <Check size={16} /> {initial ? 'Lưu thay đổi' : 'Gửi báo cáo'}
          </button>
        </div>
      </form>
    </div>
  );
}
