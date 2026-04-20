'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Plus, Trash2, CheckCircle, Loader2, Send } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { ProgressBar } from '@/components/ui/progress';
import { pageVariants, scaleInVariants } from '@/lib/animations';
import { formatCurrency } from '@/lib/format';
import posthog from 'posthog-js';

type Step = 1 | 2 | 3 | 4;
type EmitStatus = 'idle' | 'transmitting' | 'authorized' | 'rejected';

interface Item { desc: string; qty: number; price: number }

export default function EmitirPage() {
  const [step, setStep] = useState<Step>(1);
  const [docType, setDocType] = useState('nfe');
  const [clientName, setClientName] = useState('');
  const [clientDoc, setClientDoc] = useState('');
  const [items, setItems] = useState<Item[]>([{ desc: '', qty: 1, price: 0 }]);
  const [emitStatus, setEmitStatus] = useState<EmitStatus>('idle');

  const total = items.reduce((s, i) => s + i.qty * i.price, 0);

  const addItem = () => setItems((prev) => [...prev, { desc: '', qty: 1, price: 0 }]);
  const removeItem = (idx: number) => setItems((prev) => prev.filter((_, i) => i !== idx));
  const updateItem = (idx: number, field: keyof Item, value: string | number) => {
    setItems((prev) => prev.map((item, i) => i === idx ? { ...item, [field]: value } : item));
  };

  const handleEmit = async () => {
    setEmitStatus('transmitting');
    posthog.capture('fiscal_invoice_emit_started', { doc_type: docType, item_count: items.length, total });
    try {
      await new Promise((r) => setTimeout(r, 2500));
      setEmitStatus('authorized');
      posthog.capture('fiscal_invoice_authorized', { doc_type: docType, item_count: items.length, total });
    } catch (err) {
      posthog.captureException(err);
      setEmitStatus('idle');
    }
  };

  const STEPS = ['Tomador', 'Itens', 'Dados fiscais', 'Emissão'];
  const progress = ((step - 1) / (STEPS.length - 1)) * 100;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link href="/fiscal">
          <Button variant="ghost" size="icon" leftIcon={<ArrowLeft size={16} />} />
        </Link>
        <div>
          <h1 className="text-xl font-black">Emitir nota fiscal</h1>
          <p className="text-sm text-[var(--text-muted)]">Passo {step} de {STEPS.length}</p>
        </div>
      </div>

      {/* Stepper */}
      <div className="space-y-2">
        <div className="flex justify-between text-xs text-[var(--text-muted)]">
          {STEPS.map((s, i) => (
            <span key={s} className={step > i ? 'text-brand-400 font-semibold' : ''}>{s}</span>
          ))}
        </div>
        <ProgressBar value={progress} variant="brand" size="md" />
      </div>

      {/* Steps */}
      <motion.div variants={pageVariants} initial="initial" animate="animate" key={step}>

        {step === 1 && (
          <div className="card p-6 space-y-4">
            <h2 className="font-bold text-[var(--text-primary)]">Dados do tomador / destinatário</h2>
            <Select
              label="Tipo de documento"
              value={docType}
              onChange={(e) => setDocType(e.target.value)}
              options={[
                { value: 'nfe', label: 'NF-e (produto)' },
                { value: 'nfse', label: 'NFS-e (serviço)' },
                { value: 'nfce', label: 'NFC-e (consumidor)' },
              ]}
            />
            <Input
              label="Buscar cliente cadastrado"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              placeholder="Nome ou CNPJ/CPF"
            />
            <div className="border-t border-[var(--border)] pt-4">
              <p className="text-xs text-[var(--text-muted)] mb-3">Ou preencher manualmente:</p>
              <div className="grid gap-3">
                <Input label="Razão social / Nome" placeholder="Ex: João da Silva" />
                <div className="grid grid-cols-2 gap-3">
                  <Input label="CNPJ / CPF" value={clientDoc} onChange={(e) => setClientDoc(e.target.value)} placeholder="00.000.000/0001-00" />
                  <Input label="IE" placeholder="Isento (opcional)" />
                </div>
                <Input label="E-mail (para entrega da nota)" placeholder="email@empresa.com.br" type="email" />
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="card p-6 space-y-4">
            <h2 className="font-bold text-[var(--text-primary)]">Itens / Serviços</h2>
            <div className="space-y-3">
              {items.map((item, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-2 items-end">
                  <div className="col-span-5">
                    <Input
                      label={idx === 0 ? 'Descrição' : ''}
                      value={item.desc}
                      onChange={(e) => updateItem(idx, 'desc', e.target.value)}
                      placeholder="Serviço ou produto"
                    />
                  </div>
                  <div className="col-span-2">
                    <Input
                      label={idx === 0 ? 'Qtd' : ''}
                      type="number"
                      value={item.qty}
                      onChange={(e) => updateItem(idx, 'qty', Number(e.target.value))}
                      min={1}
                    />
                  </div>
                  <div className="col-span-4">
                    <Input
                      label={idx === 0 ? 'Valor unitário' : ''}
                      type="number"
                      value={item.price}
                      onChange={(e) => updateItem(idx, 'price', Number(e.target.value))}
                      placeholder="0,00"
                    />
                  </div>
                  <div className="col-span-1">
                    <button
                      onClick={() => removeItem(idx)}
                      disabled={items.length === 1}
                      className="h-10 w-10 flex items-center justify-center rounded-lg hover:bg-danger-500/10 text-[var(--text-muted)] hover:text-danger-400 transition-colors disabled:opacity-30"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <Button variant="ghost" size="sm" leftIcon={<Plus size={14} />} onClick={addItem}>
              Adicionar item
            </Button>
            <div className="border-t border-[var(--border)] pt-3 flex justify-between items-center">
              <span className="text-sm text-[var(--text-muted)]">Total</span>
              <span className="text-xl font-black font-mono gradient-text">{formatCurrency(total)}</span>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="card p-6 space-y-4">
            <h2 className="font-bold text-[var(--text-primary)]">Dados fiscais</h2>
            <div className="grid gap-3">
              <div className="grid grid-cols-2 gap-3">
                <Input label="NCM (NF-e) / Cód. Serviço" placeholder="Ex: 8471.30.19" />
                <Input label="CFOP" placeholder="Ex: 5102" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Select
                  label="CST / CSOSN"
                  options={[
                    { value: '400', label: '400 — Não tributado' },
                    { value: '102', label: '102 — Simples Nacional' },
                    { value: '500', label: '500 — ICMS cobrado anteriormente' },
                  ]}
                />
                <Select
                  label="Ambiente"
                  options={[
                    { value: 'homologacao', label: '🟡 Homologação (teste)' },
                    { value: 'producao', label: '🟢 Produção' },
                  ]}
                />
              </div>
              <div className="p-3 rounded-xl border border-warning-500/30 bg-warning-500/5 text-xs text-warning-400">
                ⚠️ Parametrização fiscal incorreta é risco do emitente. Confirme com seu contador antes de emitir em produção.
              </div>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="card p-6 space-y-5">
            <h2 className="font-bold text-[var(--text-primary)]">Revisão e emissão</h2>

            {/* Preview */}
            <div className="bg-surface-700 rounded-xl border border-surface-500 p-4 text-sm space-y-2">
              <div className="flex justify-between border-b border-surface-600 pb-2 mb-2">
                <span className="font-semibold text-[var(--text-primary)]">NF-e</span>
                <Badge variant="muted">Rascunho</Badge>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div><span className="text-[var(--text-muted)]">Tomador:</span> {clientName || 'João da Silva'}</div>
                <div><span className="text-[var(--text-muted)]">CPF/CNPJ:</span> {clientDoc || '123.456.789-00'}</div>
                <div><span className="text-[var(--text-muted)]">Itens:</span> {items.length}</div>
                <div><span className="text-[var(--text-muted)]">Total:</span> <strong className="text-receita-300">{formatCurrency(total)}</strong></div>
              </div>
            </div>

            {emitStatus === 'idle' && (
              <Button
                className="w-full"
                size="lg"
                onClick={handleEmit}
                leftIcon={<Send size={16} />}
              >
                Emitir nota fiscal
              </Button>
            )}

            {emitStatus === 'transmitting' && (
              <div className="flex flex-col items-center gap-3 py-6">
                <Loader2 size={40} className="text-brand-400 animate-spin" />
                <p className="text-sm text-[var(--text-muted)]">Transmitindo para a SEFAZ...</p>
              </div>
            )}

            {emitStatus === 'authorized' && (
              <motion.div variants={scaleInVariants} initial="initial" animate="animate" className="flex flex-col items-center gap-4 py-4">
                <div className="h-16 w-16 rounded-full bg-receita-300/15 flex items-center justify-center">
                  <CheckCircle size={36} className="text-receita-300" />
                </div>
                <div className="text-center">
                  <p className="font-bold text-receita-300 text-lg">Nota autorizada!</p>
                  <p className="text-sm text-[var(--text-muted)]">NF-e #000126 · Chave: 35260419...</p>
                </div>
                <div className="flex gap-2 w-full">
                  <Button variant="secondary" className="flex-1">Download PDF</Button>
                  <Button variant="secondary" className="flex-1">Download XML</Button>
                  <Button className="flex-1" leftIcon={<Send size={14} />}>WhatsApp</Button>
                </div>
                <Link href="/fiscal" className="text-sm text-brand-400 hover:underline">
                  Voltar para o painel fiscal
                </Link>
              </motion.div>
            )}
          </div>
        )}
      </motion.div>

      {/* Navigation */}
      {emitStatus === 'idle' && step < 4 && (
        <div className="flex justify-between">
          <Button variant="ghost" leftIcon={<ArrowLeft size={16} />} onClick={() => setStep((s) => (s - 1) as Step)} disabled={step === 1}>
            Voltar
          </Button>
          <Button rightIcon={<ArrowRight size={16} />} onClick={() => setStep((s) => (s + 1) as Step)}>
            Continuar
          </Button>
        </div>
      )}
    </div>
  );
}
