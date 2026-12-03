// ══════════════════════════════════════════════════════════════
// 🏢 NO & NO - COMPANY EMPIRE & 24H PROTECTION SHIELD
// ══════════════════════════════════════════════════════════════

import { save } from '../../lib/db.js';
import { money } from '../../lib/utils.js';

export default [
  {
    name: 'شركة',
    aliases: ['شركتي', 'company'],
    desc: 'تأسيس شركة خاصة، جمع أرباحها كل 6 ساعات، وتطوير مستواها لزيادة الدخل',
    usage: ['.شركة', '.شركة تأسيس <الاسم>', '.شركة جمع', '.شركة تطوير'],
    async run({ u, args, reply }) {
      const sub = (args[0] || '').trim().toLowerCase();
      const rest = args.slice(1).join(' ').trim();

      if (sub === 'تأسيس' || sub === 'انشاء' || sub === 'تاسيس') {
        if (u.company) return reply(`⚠️ لديك شركة بالفعل باسم *${u.company.name}* (المستوى ${u.company.level})!`);
        if (!rest) return reply('💡 اكتب اسم شركتك الجديدة: `.شركة تأسيس نون تكنولوجي`');
        const cost = 2000;
        if ((u.money || 0) < cost) return reply(`❌ تأسيس الشركة يكلف *${money(cost)}* 💵 (رصيدك: ${money(u.money || 0)}).`);
        u.money -= cost;
        u.company = { name: rest.slice(0, 30), level: 1, lastCollect: Date.now() };
        save();
        return reply(`🎉 *مبروك تأسيس شركة "${u.company.name}"!*\n🏢 المستوى: 1 | 💰 الربح كل 6 ساعات: *1,000 💵*\n💡 لجمع الأرباح: \`.شركة جمع\``);
      }

      if (!u.company) {
        return reply('🏢 *ليس لديك شركة بعد!*\n💡 لتأسيس شركتك الخاصة (بتكلفة 2,000 💵):\n`.شركة تأسيس <اسم الشركة>`');
      }

      const profitPerCycle = u.company.level * 1000;
      const upgradeCost = u.company.level * 3000;
      const cycleMs = 6 * 3600 * 1000;

      if (sub === 'جمع' || sub === 'ارباح' || sub === 'collect') {
        const elapsed = Date.now() - (u.company.lastCollect || 0);
        if (elapsed < cycleMs) {
          const leftMins = Math.ceil((cycleMs - elapsed) / 60000);
          const hrs = Math.floor(leftMins / 60);
          const mins = leftMins % 60;
          return reply(`⏳ *لم يكتمل وقت دورة الأرباح بعد!*\nمتبقي: *${hrs} ساعة و ${mins} دقيقة*.`);
        }
        u.company.lastCollect = Date.now();
        u.money = (u.money || 0) + profitPerCycle;
        save();
        return reply(`💰 *تم جمع أرباح شركة "${u.company.name}"!*\n➕ الربح المضاف: *+${money(profitPerCycle)}* 💵\n👛 رصيدك الآن: *${money(u.money)}* 💵`);
      }

      if (sub === 'تطوير' || sub === 'ترقية' || sub === 'upgrade') {
        if ((u.money || 0) < upgradeCost) {
          return reply(`❌ تطوير الشركة للمستوى ${u.company.level + 1} يكلف *${money(upgradeCost)}* 💵 (رصيدك: ${money(u.money || 0)}).`);
        }
        u.money -= upgradeCost;
        u.company.level += 1;
        save();
        return reply(`🚀 *تم تطوير شركة "${u.company.name}" إلى المستوى ${u.company.level}!*\n📈 أرباحك الجديدة كل 6 ساعات: *${money(u.company.level * 1000)}* 💵`);
      }

      return reply(`┏━━━〔 🏢 *شركة: ${u.company.name}* 〕━━━┓
┃ ⭐ *المستوى:* ${u.company.level}
┃ 💰 *الربح كل 6 ساعات:* ${money(profitPerCycle)} 💵
┃ 🚀 *تكلفة التطوير القادم:* ${money(upgradeCost)} 💵
┃
┃ 💡 الأوامر: \`.شركة جمع\` | \`.شركة تطوير\`
┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛`);
    }
  },

  {
    name: 'درع_الحماية',
    aliases: ['درع_24', 'حماية_البنك'],
    desc: 'شراء درع حماية لمدة 24 ساعة كاملة يحمي رصيدك من أمر .سرقة',
    usage: ['.درع_الحماية'],
    async run({ u, reply }) {
      const price = 1500;
      if (u.shield24h && u.shield24h > Date.now()) {
        const leftHrs = ((u.shield24h - Date.now()) / 3600000).toFixed(1);
        return reply(`🛡️ *درع الحماية مفعّل لديك بالفعل!* متبقي *${leftHrs}* ساعة.`);
      }
      if ((u.money || 0) < price) {
        return reply(`❌ سعر درع الحماية 24 ساعة هو *${money(price)}* 💵 (رصيدك: ${money(u.money || 0)}).`);
      }
      u.money -= price;
      u.shield24h = Date.now() + 24 * 3600 * 1000;
      save();
      return reply(`🛡️ *تم تفعيل درع الحماية بنجاح لمدة 24 ساعة كاملة!*\n💰 المتبقي في رصيدك: *${money(u.money)}* 💵\n🔒 لن يتمكن أي عضو من سرقتك طوال الـ 24 ساعة القادمة.`);
    }
  }
];
