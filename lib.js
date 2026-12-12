// Amer Karim Practical Report Builder - the apparatus, method, table headings, graph axes, precautions and the
// calculation for the practicals on the Thanawiya course, assembled into a report a student can print (no DOM)
(function (root) {
  'use strict';

  function num(v, name) {
    var n = Number(v);
    if (!isFinite(n)) throw new Error(name + ' لازم يكون رقم');
    return n;
  }
  function positive(v, name) {
    var n = num(v, name);
    if (n <= 0) throw new Error(name + ' لازم يكون أكبر من صفر');
    return n;
  }

  function fit(rows) {
    if (!rows || rows.length < 2) throw new Error('محتاج قراءتين على الأقل');
    var n = rows.length, sx = 0, sy = 0, sxx = 0, sxy = 0, i, x, y;
    for (i = 0; i < n; i++) {
      x = num(rows[i][0], 'القيمة الأولى في القراءة ' + (i + 1));
      y = num(rows[i][1], 'القيمة الثانية في القراءة ' + (i + 1));
      sx += x; sy += y; sxx += x * x; sxy += x * y;
    }
    var den = n * sxx - sx * sx;
    if (Math.abs(den) < 1e-12) throw new Error('القيم الأولى كلها متساوية، مفيش خط يترسم');
    var slope = (n * sxy - sx * sy) / den;
    return { count: n, slope: slope, intercept: (sy - slope * sx) / n };
  }

  var EXPERIMENTS = [
    {
      id: 'ohm',
      title: 'قانون أوم: مقاومة سلك',
      aim: 'تعيين مقاومة سلك من العلاقة بين فرق الجهد وشدة التيار.',
      apparatus: ['بطارية أو مصدر جهد مستمر', 'سلك المقاومة المطلوب', 'فولتميتر', 'أميتير', 'مقاومة متغيرة (رheostat)', 'أسلاك توصيل', 'مفتاح'],
      method: [
        'توصل الدائرة على التوالي: المصدر، الأميتير، السلك، المقاومة المتغيرة، والمفتاح، والفولتميتر على طرفي السلك.',
        'تغلق المفتاح وتضبط المقاومة المتغيرة على أقل تيار، ثم تسجل قراءة الفولتميتر والأميتير.',
        'تزيد التيار تدريجياً في خمس خطوات وتسجل كل زوج من القراءات.',
        'ترسم فرق الجهد على المحور الرأسي وشدة التيار على المحور الأفقي، وميل الخط هو المقاومة.',
        'تكرر القياسات مع عكس اتجاه التيار لتقليل أثر المجال المغناطيسي للأرض.'
      ],
      columns: ['شدة التيار (A)', 'فرق الجهد (V)'],
      graph: { x: 'شدة التيار (A)', y: 'فرق الجهد (V)', slope: 'الميل = المقاومة (Ω)' },
      precautions: [
        'تبدأ بأقل تيار حتى لا يسخن السلك فتتغير مقاومته.',
        'تكون أجهزة القياس من النوع الجيد ومتصلة في الدائرة في موضعها الصحيح.',
        'تقصر زمن مرور التيار في كل قراءة.',
        'تعكس اتجاه التيار وتأخذ متوسط القراءتين.'
      ],
      calculate: function (rows) {
        var f = fit(rows);
        if (f.slope <= 0) throw new Error('الميل سالب: القراءات مش متوافقة مع قانون أوم');
        return {
          table: rows,
          resultLabel: 'المقاومة',
          resultValue: f.slope,
          unit: 'Ω',
          working: 'الميل = ΔV / ΔI = ' + f.slope.toFixed(4) + ' أوم، والجزء المقطوع ' + f.intercept.toFixed(4) + ' فولت'
        };
      }
    },
    {
      id: 'newton',
      title: 'قانون نيوتن الثاني: كتلة عربة',
      aim: 'تعيين كتلة عربة وقوة الاحتكاك من العلاقة بين القوة والعجلة.',
      apparatus: ['عربة على ممر أفقي', 'بكرة', 'أثقال معلقة', 'شريط أو مسطرة', 'ساعة إيقاف أو بوابة زمن', 'ميزان'],
      method: [
        'تضع العربة على الممر وتصل بها خيطاً يمر على البكرة ويتدلى منه ثقل.',
        'تقيس المسافة التي تقطعها العربة والزمن، وتحسب العجلة من s = ½ a t².',
        'تكرر التجربة بأثقال مختلفة وتسجل القوة (وزن الثقل) والعجلة.',
        'ترسم القوة على المحور الرأسي والعجلة على الأفقي، والميل هو الكتلة والجزء المقطوع هو الاحتكاك.',
        'تعيد التجربة بعد وضع كتل إضافية على العربة لتأكيد أن الميل يزيد.'
      ],
      columns: ['العجلة (m/s^2)', 'القوة (N)'],
      graph: { x: 'العجلة (m/s^2)', y: 'القوة (N)', slope: 'الميل = الكتلة (kg)' },
      precautions: [
        'يكون الممر أفقياً ومستوياً حتى لا يضيف ميل صغير قوة إضافية.',
        'يبدأ الثقل من نفس الموضع في كل تجربة.',
        'يؤخذ في الاعتبار كتلة الخيط والبكرة إن كانت مطلوبة.',
        'تكرر كل قياس ثلاث مرات ويؤخذ المتوسط.'
      ],
      calculate: function (rows) {
        var f = fit(rows);
        if (f.slope <= 0) throw new Error('الميل سالب: لازم القوة تزيد مع العجلة');
        return {
          table: rows,
          resultLabel: 'الكتلة',
          resultValue: f.slope,
          unit: 'kg',
          working: 'الميل = ΔF / Δa = ' + f.slope.toFixed(4) + ' كجم، وقوة الاحتكاك من الجزء المقطوع ' + Math.abs(f.intercept).toFixed(4) + ' نيوتن'
        };
      }
    },
    {
      id: 'specific-heat',
      title: 'الحرارة النوعية لمعدن',
      aim: 'تعيين الحرارة النوعية لمعدن بطريقة الخلط.',
      apparatus: ['مسعر (كالوريمتر)', 'ميزان حساس', 'ترمومتر', 'ماء', 'قطعة المعدن', 'حمام مائي أو سخان', 'وعاء عازل'],
      method: [
        'تزن كتلة الماء البارد في المسعر ودرجة حرارته الابتدائية.',
        'تسخن قطعة المعدن في ماء مغلي وتتركها حتى تصل حرارة الماء ثم تزنها.',
        'تنقل المعدن سريعاً إلى المسعر وتقلب برفق وتتابع الترمومتر حتى تثبت أعلى درجة حرارة.',
        'تحسب الحرارة التي اكتسبها الماء: m_w c_w ΔT_w، ثم تقسمها على كتلة المعدن وانخفاض حرارته.',
        'تعيد التجربة بمعدن آخر وتقارن بالقيَم المعروفة.'
      ],
      columns: ['كتلة الماء (kg)', 'كتلة المعدن (kg)', 'حرارة الماء الابتدائية (C)', 'حرارة المعدن (C)', 'أعلى حرارة للخليط (C)'],
      graph: { x: 'لا يوجد رسم في هذه التجربة', y: '', slope: 'الحساب مباشر من قانون الخلط' },
      precautions: [
        'تنقل المعدن بسرعة حتى لا يفقد حرارة في الهواء.',
        'يقلب الماء برفق حتى تتساوى الحرارة بدون فقد.',
        'يكون المسعر جافاً من الداخل قبل بدء التجربة.',
        'يؤخذ في الاعتبار سعة المسعر الحرارية إن طُلبت.'
      ],
      calculate: function (rows) {
        if (!rows || rows.length !== 1) throw new Error('التجربة دي بتاخد صف واحد بس فيه خمس قيم');
        if (!rows[0] || rows[0].length !== 5) throw new Error('الصف لازم يكون فيه خمس قيم بالترتيب: كتلة الماء، كتلة المعدن، حرارة الماء، حرارة المعدن، أعلى حرارة');
        var r = rows[0];
        var mw = positive(r[0], 'كتلة الماء');
        var mm = positive(r[1], 'كتلة المعدن');
        var tw = num(r[2], 'حرارة الماء الابتدائية');
        var tm = num(r[3], 'حرارة المعدن');
        var tf = num(r[4], 'أعلى حرارة للخليط');
        if (tm <= tf) throw new Error('حرارة المعدن لازم تكون أعلى من حرارة الخليط');
        if (tf <= tw) throw new Error('حرارة الخليط لازم تكون أعلى من حرارة الماء الابتدائية');
        var cw = 4186;
        var gained = mw * cw * (tf - tw);
        var c = gained / (mm * (tm - tf));
        return {
          table: rows,
          resultLabel: 'الحرارة النوعية للمعدن',
          resultValue: c,
          unit: 'J/(kg K)',
          working: 'الحرارة التي كسبها الماء = ' + gained.toFixed(1) + ' جول، وتقسم على ' + mm.toFixed(4) + ' كجم × ' + (tm - tf).toFixed(2) + ' كلفن'
        };
      }
    },
    {
      id: 'refractive',
      title: 'معامل انكسار سائل',
      aim: 'تعيين معامل انكسار سائل من العمق الحقيقي والعمق الظاهري.',
      apparatus: ['حوض أو كأس عميق', 'السائل', 'مسطرة رأسية', 'دبوس أو علامة صغيرة', 'ميكروسكوب متنقل أو مسطرة متحركة'],
      method: [
        'تضع علامة على قاع الحوض وتقيس العمق الحقيقي بالمسطرة.',
        'تنظر رأسياً من أعلى السائل وتحرك المسطرة حتى تنطبق العلامة على سطح السائل، فتحصل على العمق الظاهري.',
        'تقسم العمق الحقيقي على الظاهري لتحصل على معامل الانكسار.',
        'تكرر القياس بثلاثة أعماق مختلفة وتأخذ المتوسط.',
        'تقارن النتيجة بقيمة الماء المعروفة 1.33.'
      ],
      columns: ['العمق الحقيقي (cm)', 'العمق الظاهري (cm)'],
      graph: { x: 'العمق الظاهري (cm)', y: 'العمق الحقيقي (cm)', slope: 'الميل = معامل الانكسار' },
      precautions: [
        'يكون النظر رأسياً تماماً، لأن النظر المائل يعطي قراءة خاطئة.',
        'تكون العلامة صغيرة وواضحة.',
        'يترك السائل ساكناً قبل القياس.',
        'تؤخذ ثلاثة قياسات على الأقل ويؤخذ المتوسط.'
      ],
      calculate: function (rows) {
        // the readings are recorded as real depth then apparent depth, but the line is drawn with the
        // apparent depth on the x axis, so the pair goes into the fit the other way round
        var swapped = [], i;
        if (!rows) throw new Error('محتاج قراءتين على الأقل');
        for (i = 0; i < rows.length; i++) swapped.push([rows[i][1], rows[i][0]]);
        var f = fit(swapped);
        if (f.slope < 1) throw new Error('معامل الانكسار لازم يكون أكبر من واحد: راجع القراءات');
        return {
          table: rows,
          resultLabel: 'معامل الانكسار',
          resultValue: f.slope,
          unit: '',
          working: 'الميل = العمق الحقيقي / العمق الظاهري = ' + f.slope.toFixed(4) + ' من ' + f.count + ' قراءات'
        };
      }
    },
    {
      id: 'density',
      title: 'كثافة مادة صلبة',
      aim: 'تعيين كثافة مادة صلبة من العلاقة بين الكتلة والحجم.',
      apparatus: ['ميزان حساس', 'مخبار مدرج', 'ماء', 'قطع من المادة بأحجام مختلفة', 'منديل ورق'],
      method: [
        'تزن كل قطعة على الميزان وتسجل كتلتها.',
        'تضع كمية من الماء في المخبار المدرج وتسجل الحجم الابتدائي.',
        'تغمر القطعة برفق وتسجل الحجم الجديد، والفرق هو حجم القطعة.',
        'ترسم الكتلة على المحور الرأسي والحجم على الأفقي، والميل هو الكثافة.',
        'تجفف القطع بين القياسات حتى لا يتغير الوزن.'
      ],
      columns: ['الحجم (cm^3)', 'الكتلة (g)'],
      graph: { x: 'الحجم (cm^3)', y: 'الكتلة (g)', slope: 'الميل = الكثافة (g/cm^3)' },
      precautions: [
        'تغمر القطعة برفق حتى لا يتطاير ماء أو تخرج فقاعات هواء.',
        'يقرأ سطح الماء عند أسفل التقعيرة وعينك في مستوى السطح.',
        'تجفف القطعة قبل الوزن.',
        'يستخدم مخبار مدرج مناسب الحجم لتقليل نسبة الخطأ.'
      ],
      calculate: function (rows) {
        var f = fit(rows);
        if (f.slope <= 0) throw new Error('الميل سالب: الكتلة لازم تزيد مع الحجم');
        return {
          table: rows,
          resultLabel: 'الكثافة',
          resultValue: f.slope,
          unit: 'g/cm^3',
          working: 'الميل = Δm / ΔV = ' + f.slope.toFixed(4) + ' جرام لكل سنتيمتر مكعب من ' + f.count + ' قراءات'
        };
      }
    }
  ];

  function list() {
    var out = [], i;
    for (i = 0; i < EXPERIMENTS.length; i++) {
      out.push({ id: EXPERIMENTS[i].id, title: EXPERIMENTS[i].title, columns: EXPERIMENTS[i].columns.slice() });
    }
    return out;
  }

  function find(id) {
    var key = String(id === null || id === undefined ? '' : id).trim(), i;
    if (!key) throw new Error('اختر تجربة أولاً');
    for (i = 0; i < EXPERIMENTS.length; i++) {
      if (EXPERIMENTS[i].id === key || EXPERIMENTS[i].title === key) return EXPERIMENTS[i];
    }
    throw new Error('تجربة غير معروفة: ' + id);
  }

  function report(id, rows) {
    var e = find(id);
    var calc = e.calculate(rows);
    return {
      id: e.id,
      title: e.title,
      aim: e.aim,
      apparatus: e.apparatus.slice(),
      method: e.method.slice(),
      columns: e.columns.slice(),
      readings: calc.table,
      graph: { x: e.graph.x, y: e.graph.y, slope: e.graph.slope },
      precautions: e.precautions.slice(),
      resultLabel: calc.resultLabel,
      resultValue: calc.resultValue,
      unit: calc.unit,
      working: calc.working
    };
  }

  var api = {
    list: list,
    find: find,
    report: report,
    fit: fit
  };

  if (typeof module === 'object' && module.exports) module.exports = api;
  root.PracticalReport = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);