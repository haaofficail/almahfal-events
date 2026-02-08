/**
 * ESLint Rule: no-hardcoded-colors
 * يمنع استخدام hex colors أو inline color styles في صفحات Admin
 * 
 * ⚠️ CRITICAL: هذا Guardrail إجباري لضمان استخدام Design Tokens فقط
 */

module.exports = {
  meta: {
    type: 'problem',
    docs: {
      description: 'منع استخدام hex colors أو inline color styles في صفحات Admin',
      category: 'Design System',
      recommended: true,
    },
    messages: {
      noHexColors: 'ممنوع استخدام hex colors مباشرة. استخدم CSS variables من Nasaq Design Tokens (--primary, --background, etc.)',
      noInlineColors: 'ممنوع استخدام inline color styles. استخدم CSS variables من Nasaq Design Tokens.',
    },
    schema: [],
  },

  create(context) {
    const filename = context.getFilename();
    
    // تطبيق القاعدة فقط على ملفات Admin
    if (!filename.includes('/admin/') && !filename.includes('/design-system/')) {
      return {};
    }

    return {
      // منع hex colors في className
      JSXAttribute(node) {
        if (node.name.name === 'className' && node.value) {
          const value = node.value.value || (node.value.expression && node.value.expression.value);
          if (typeof value === 'string' && /#[0-9A-Fa-f]{3,6}/.test(value)) {
            context.report({
              node,
              messageId: 'noHexColors',
            });
          }
        }
        
        // منع inline color styles
        if (node.name.name === 'style' && node.value) {
          const styleValue = JSON.stringify(node.value);
          if (/color|background|border/.test(styleValue) && /#[0-9A-Fa-f]{3,6}/.test(styleValue)) {
            context.report({
              node,
              messageId: 'noInlineColors',
            });
          }
        }
      },

      // منع hex colors في template literals
      TemplateLiteral(node) {
        const source = context.getSourceCode().getText(node);
        if (/#[0-9A-Fa-f]{3,6}/.test(source)) {
          context.report({
            node,
            messageId: 'noHexColors',
          });
        }
      },

      // منع hex colors في string literals
      Literal(node) {
        if (typeof node.value === 'string' && /#[0-9A-Fa-f]{3,6}/.test(node.value)) {
          // استثناء: السماح بـ hex colors في ملفات tokens/theme
          if (filename.includes('tokens') || filename.includes('theme.css') || filename.includes('nasaq-theme')) {
            return;
          }
          
          context.report({
            node,
            messageId: 'noHexColors',
          });
        }
      },
    };
  },
};
