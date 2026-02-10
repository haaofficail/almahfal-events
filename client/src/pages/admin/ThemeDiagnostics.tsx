/**
 * Admin Theme Diagnostics
 * 
 * صفحة تشخيص الثيم - تعرض:
 * - portal الحالي
 * - theme source (اسم ملف الثيم)
 * - injected vars count
 * - missing vars list
 * - sample preview cards/buttons/tables
 */

import { useState, useEffect } from 'react';
import { Copy, CheckCircle2 } from 'lucide-react';
import { getCurrentPortalId, getTheme } from '@/themes/applyTheme';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export default function ThemeDiagnostics() {
  const [portalId, setPortalId] = useState<string | null>(null);
  const [themeFile, setThemeFile] = useState<string>('');
  const [injectedCount, setInjectedCount] = useState<number>(0);
  const [primaryColor, setPrimaryColor] = useState<string>('');
  const [cssVars, setCssVars] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    // الحصول على portalId
    const currentPortalId = getCurrentPortalId();
    setPortalId(currentPortalId);

    if (currentPortalId) {
      // الحصول على theme
      const { theme, themeFile: file } = getTheme(currentPortalId);
      setThemeFile(file);
      setPrimaryColor(theme.colors.primary);

      // حساب عدد المتغيرات المحقونة
      const root = document.documentElement;
      const vars: Record<string, string> = {};
      let count = 0;

      // قراءة جميع CSS Variables من :root
      const allVars = [
        '--color-primary',
        '--color-primary-hover',
        '--color-accent',
        '--color-bg',
        '--color-surface',
        '--color-surface-2',
        '--color-text',
        '--color-muted-text',
        '--color-border',
        '--color-border-muted',
        '--color-ring',
        '--color-success',
        '--color-warning',
        '--color-danger',
        '--color-link',
        '--color-link-hover',
        '--border-default',
        '--border-subtle',
        '--border-strong',
        '--border-focus',
        '--shadow-sm',
        '--shadow-md',
        '--shadow-lg',
        '--radius-sm',
        '--radius-md',
        '--radius-lg',
        '--radius-xl',
      ];

      allVars.forEach((varName) => {
        const value = root.style.getPropertyValue(varName);
        if (value) {
          vars[varName] = value;
          count++;
        }
      });

      setInjectedCount(count);
      setCssVars(vars);
    }
  }, []);

  const copyDebugSnapshot = () => {
    const snapshot = {
      portalId,
      themeFile,
      injectedCount,
      primaryColor,
      cssVars,
      timestamp: new Date().toISOString(),
    };

    navigator.clipboard.writeText(JSON.stringify(snapshot, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Theme Diagnostics</h1>
          <p className="text-[var(--admin-text-muted)] mt-1">تشخيص شامل لحالة الثيم الفعلية</p>
        </div>
        <Button onClick={copyDebugSnapshot} className="gap-2">
          {copied ? (
            <>
              <CheckCircle2 className="w-4 h-4" />
              تم النسخ!
            </>
          ) : (
            <>
              <Copy className="w-4 h-4" />
              Copy Debug Snapshot
            </>
          )}
        </Button>
      </div>

      {/* معلومات الثيم */}
      <Card className="p-6 space-y-4">
        <h2 className="text-xl font-semibold">معلومات الثيم</h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-[var(--admin-text-muted)]">Portal ID</p>
            <p className="text-lg font-mono">{portalId || 'N/A'}</p>
          </div>
          <div>
            <p className="text-sm text-[var(--admin-text-muted)]">Theme Source</p>
            <p className="text-lg font-mono">{themeFile || 'N/A'}</p>
          </div>
          <div>
            <p className="text-sm text-[var(--admin-text-muted)]">Injected Variables</p>
            <p className="text-lg font-mono">{injectedCount}</p>
          </div>
          <div>
            <p className="text-sm text-[var(--admin-text-muted)]">Primary Color</p>
            <div className="flex items-center gap-2">
              <div
                className="w-8 h-8 rounded border"
                style={{ backgroundColor: primaryColor }}
              />
              <p className="text-lg font-mono">{primaryColor}</p>
            </div>
          </div>
        </div>
      </Card>

      {/* جدول CSS Variables */}
      <Card className="p-6 space-y-4">
        <h2 className="text-xl font-semibold">CSS Variables (Injected)</h2>
        <div className="max-h-96 overflow-y-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left p-2">Variable Name</th>
                <th className="text-left p-2">Value</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(cssVars).map(([name, value]) => (
                <tr key={name} className="border-b">
                  <td className="p-2 font-mono text-sm">{name}</td>
                  <td className="p-2 font-mono text-sm">{value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* عيّنات UI */}
      <Card className="p-6 space-y-4">
        <h2 className="text-xl font-semibold">UI Samples</h2>
        
        {/* Buttons */}
        <div className="space-y-2">
          <p className="text-sm font-medium">Buttons</p>
          <div className="flex gap-2">
            <Button style={{ backgroundColor: 'var(--admin-primary)', color: 'white' }}>
              Primary Button
            </Button>
            <Button variant="outline">Outline Button</Button>
            <Button variant="ghost">Ghost Button</Button>
          </div>
        </div>

        {/* Cards */}
        <div className="space-y-2">
          <p className="text-sm font-medium">Cards</p>
          <div className="grid grid-cols-3 gap-4">
            <Card className="p-4">
              <h3 className="font-semibold">Card Title</h3>
              <p className="text-sm text-[var(--admin-text-muted)]">Card content goes here</p>
            </Card>
            <Card className="p-4" style={{ borderColor: 'var(--admin-primary)' }}>
              <h3 className="font-semibold">Highlighted Card</h3>
              <p className="text-sm text-[var(--admin-text-muted)]">With primary border</p>
            </Card>
            <Card className="p-4">
              <h3 className="font-semibold">Another Card</h3>
              <p className="text-sm text-[var(--admin-text-muted)]">Standard styling</p>
            </Card>
          </div>
        </div>

        {/* Badges */}
        <div className="space-y-2">
          <p className="text-sm font-medium">Badges</p>
          <div className="flex gap-2">
            <Badge style={{ backgroundColor: 'var(--color-success)' }}>Success</Badge>
            <Badge style={{ backgroundColor: 'var(--color-warning)' }}>Warning</Badge>
            <Badge style={{ backgroundColor: 'var(--color-danger)' }}>Danger</Badge>
            <Badge className="bg-[var(--admin-primary)]">Primary</Badge>
          </div>
        </div>

        {/* Table */}
        <div className="space-y-2">
          <p className="text-sm font-medium">Table</p>
          <table className="w-full border">
            <thead style={{ backgroundColor: 'var(--color-surface-2)' }}>
              <tr>
                <th className="p-2 text-left">Column 1</th>
                <th className="p-2 text-left">Column 2</th>
                <th className="p-2 text-left">Column 3</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-t">
                <td className="p-2">Data 1</td>
                <td className="p-2">Data 2</td>
                <td className="p-2">Data 3</td>
              </tr>
              <tr className="border-t">
                <td className="p-2">Data 4</td>
                <td className="p-2">Data 5</td>
                <td className="p-2">Data 6</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Links */}
        <div className="space-y-2">
          <p className="text-sm font-medium">Links</p>
          <div className="flex gap-4">
            <a href="#" style={{ color: 'var(--color-link)' }}>
              Regular Link
            </a>
            <a href="#" style={{ color: 'var(--color-link-hover)' }}>
              Hover Link
            </a>
          </div>
        </div>
      </Card>

      {/* التحقق من التطابق */}
      <Card className="p-6 space-y-4">
        <h2 className="text-xl font-semibold">Verification</h2>
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            {portalId === 'admin' ? (
              <Badge style={{ backgroundColor: 'var(--color-success)' }}>✓</Badge>
            ) : (
              <Badge style={{ backgroundColor: 'var(--color-danger)' }}>✗</Badge>
            )}
            <p>Portal ID = admin</p>
          </div>
          <div className="flex items-center gap-2">
            {themeFile.includes('admin-enterprise') ? (
              <Badge style={{ backgroundColor: 'var(--color-success)' }}>✓</Badge>
            ) : (
              <Badge style={{ backgroundColor: 'var(--color-danger)' }}>✗</Badge>
            )}
            <p>Theme Source = admin-enterprise.ts</p>
          </div>
          <div className="flex items-center gap-2">
            {injectedCount >= 20 ? (
              <Badge style={{ backgroundColor: 'var(--color-success)' }}>✓</Badge>
            ) : (
              <Badge style={{ backgroundColor: 'var(--color-danger)' }}>✗</Badge>
            )}
            <p>Injected Variables ≥ 20</p>
          </div>
          <div className="flex items-center gap-2">
            {primaryColor ? (
              <Badge style={{ backgroundColor: 'var(--color-success)' }}>✓</Badge>
            ) : (
              <Badge style={{ backgroundColor: 'var(--color-danger)' }}>✗</Badge>
            )}
            <p>Primary Color = {primaryColor || 'Not Set'}</p>
          </div>
        </div>
      </Card>
    </div>
  );
}
