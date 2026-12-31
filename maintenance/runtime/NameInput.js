// Offline, one-syllable Pinyin input for Scarmonde (RPG Maker MV).
// Packaged with the local Unihan index and its Unicode License v3.
(function () {
    'use strict';
    var dictionary = /*__SC_LEXICON__*/{};
    var frequent = '艾尔埃阿安奥布贝巴波柏达德蒂迪多恩法菲芙弗芬格古哈赫海花华霍伊依杰加嘉吉金凯卡克可库拉莱雷兰丽莉利琳里林罗洛露路卢鲁伦米梅玛马姆莫娜妮宁诺欧佩齐瑞莎萨丝斯特泰托塔薇维文乌希亚雅叶优尤约泽白冰碧苍辰晨澄川春岚风枫霜雪月夜星曦晓影青秋千晴清泉夏雨云光空玄梦莲灵铃凌凛流龙蓝羽焰炎英樱音尘霄天剑盾山石沙澜墨明阳红舞歌悠弦心霖瑶远游航方凡木南北东西凤';
// Keep all readings. Prefer common name spellings over obscure secondary readings.
    var preferred = {
        ai:'艾爱埃', er:'尔儿', an:'安岸', ao:'奥敖傲', bei:'贝北', bo:'波博柏',
        bai:'白柏', bing:'冰兵', chen:'辰晨陈尘宸', cheng:'澄成城程', da:'达大',
        de:'德', di:'蒂迪帝', en:'恩', fei:'菲飞绯斐', feng:'风枫凤峰冯',
        fu:'芙福弗傅', ge:'格歌葛', guang:'光', hai:'海', hua:'花华桦',
        huang:'黄凰煌皇', hui:'辉慧灰惠', ji:'姬吉纪季', jian:'剑健建坚',
        jin:'金锦瑾津', jing:'静晶景京', ka:'卡', ke:'可克珂', ku:'库',
        lan:'兰蓝岚澜', lei:'雷蕾磊', li:'莉李丽璃理黎梨利力', lian:'莲连怜',
        lin:'林琳凛霖麟', ling:'灵凌玲铃零令', long:'龙隆', lu:'露路陆鹿卢鲁',
        lun:'伦轮', luo:'洛罗落萝', lv:'吕绿律旅', ma:'玛马', mei:'梅美玫妹魅',
        meng:'梦萌孟蒙', mi:'米蜜弥密', ming:'明鸣茗冥', mo:'墨莫魔默',
        na:'娜纳那', ni:'妮尼倪霓', ning:'宁凝', nuo:'诺', qi:'琪琦奇七绮齐祈',
        qian:'千倩钱茜', qing:'青晴清庆卿', qiu:'秋丘邱', sha:'莎沙纱',
        shen:'神沈深慎', shi:'诗石时师世史士', si:'斯丝思司四', tian:'天田甜',
        wei:'薇维威伟魏微', wen:'文温雯', wu:'吴舞武雾无巫乌', xi:'希西夕熙曦溪兮',
        xia:'夏霞侠', xiao:'小晓萧笑霄肖', xin:'心欣新馨信', xing:'星兴幸杏',
        xue:'雪薛学', ya:'雅亚娅芽', yan:'炎焰妍燕颜岩彦', yang:'阳杨洋扬',
        yao:'瑶遥耀妖姚', ye:'夜叶野', yi:'伊一依逸易仪翼义亦怡忆',
        yin:'音银殷隐茵', ying:'樱英影莹颖鹰', you:'优悠幽尤佑',
        yu:'雨羽宇玉余于鱼语瑜御', yuan:'元远原源缘圆', yue:'月悦越岳',
        yun:'云韵允芸', ze:'泽', zhi:'志智之芷知治', zi:'紫子梓姿'
    };
    var prefixes = Object.create(null);
    Object.keys(dictionary).forEach(function (spelling) {
        var group = dictionary[spelling];
        var first = (preferred[spelling] || '').split('').filter(function (c) {
            return group.indexOf(c) !== -1;
        }).join('');
        if (first) dictionary[spelling] = first + group.split('').filter(function (c) {
            return first.indexOf(c) === -1;
        }).join('');
        for (var i = 1; i <= spelling.length; i++) {
            var prefix = spelling.slice(0, i);
            (prefixes[prefix] || (prefixes[prefix] = [])).push(spelling);
        }
    });

    var letters = ['qwertyuiop','asdfghjkl','zxcvbnm'];
    var latin = [Window_NameInput.LATIN1, Window_NameInput.LATIN2];
    var PAGE_SIZE = 40, FIRST = 40, DONE = 89;
    var edit = Window_NameEdit.prototype, input = Window_NameInput.prototype;
    var gold = '#ffda76', ice = '#94deff', muted = '#b2bdcf';
    var refreshName = edit.refresh;
    edit.windowWidth = function () { return 636; };
    edit.charWidth = function () { return 28; };
    edit.drawChar = function (i) {
        var r=this.itemRect(i);
        this.resetTextColor();
        this.drawText(this._name[i] || '',r.x,r.y,r.width,'center');
    };
    edit.refresh = function () {
        refreshName.call(this);
        var x = this.faceWidth() + 18, w = this.contentsWidth() - x - 8;
        if (this._index>=this._maxLength) this.setCursorRect(0,0,0,0);
        this.changeTextColor(gold);
        this.drawText(this._actor.currentClass().name, x, 4, w - 80);
        this.changeTextColor(muted);
        this.drawText(this._name.length + ' / ' + this._maxLength, x, 4, w, 'right');
        this.drawText(this._nameTip || '', x, 102, w, 'center');
        this.resetTextColor();
    };

    var initialize = input.initialize;
    input.initialize = function (editor) {
        this._py = '';
        this._latin = false;
        this._pad = false;
        this._lastLetter = 0;
        this._keys = [];
        initialize.call(this, editor);
    };
    input.maxItems = function () { return this._latin ? 92 : 90; };
    input.maxRows = function () { return 9; };
    input.ensureCursorVisible = function () {}; // Both layouts always fit nine rows.
    input.itemRect = function (i) {
        var h = this.lineHeight(), row = Math.floor(i / 10), col = i % 10;
        if (this._latin && i >= 80) {
            if (i < 87) return {x:col * 40, y:8*h, width:40, height:h};
            return {x:280 + [87,88,90,91,89].indexOf(i)*64, y:8*h, width:64, height:h};
        }
        if (this.suggesting() && i>=FIRST && i<FIRST+20) {
            return {x:(i-FIRST)%5*120, y:(4+Math.floor((i-FIRST)/5))*h, width:120, height:h};
        }
        if (!this._latin && i >= 80) {
            return {x:Math.floor(col / 2)*120, y:8*h, width:120, height:h};
        }
        return {x:col*60 + (!this._latin && row===1 ? 30 : 0), y:row*h, width:60, height:h};
    };
    input.lettersForName = function () {
        return this._py ? (dictionary[this._py] || '') : frequent;
    };
    input.suggesting = function () {
        return !!this._py && !dictionary[this._py];
    };
    input.pageCount = function () {
        if (this.suggesting()) return Math.ceil(prefixes[this._py].length/20);
        return this._latin ? 2 : Math.max(1, Math.ceil(this.lettersForName().length/PAGE_SIZE));
    };
    input.isCandidate = function () {
        return !this._latin && !this.suggesting() && this._index >= FIRST && this._index < FIRST + PAGE_SIZE && !!this._keys[this._index];
    };
    input.setTip = function () {
        var tip, done = this._index===DONE, full = this._editWindow.name().length>=this._editWindow._maxLength;
        if (this._pad) {
            var act = this._index>=FIRST && this._index<80 ? 'A ' : 'X ';
            tip = this._py ? act + (this.suggesting() ? '补全' : '选字') + '　B 删除　LB/RB 翻页' :
                'B 删除　' + (done ? 'A 确定' : 'X 跳到确定') + (this._latin ? '　Y 中文' : '　Y 英文');
        } else if (full) {
            tip = done ? '名字已满　退格删除　回车确定' : '名字已满　退格删除';
        } else if (this._latin) {
            tip = done ? 'Tab 切中文　回车确定' : '可输入字母和数字　Tab 切中文';
        } else if (this.suggesting()) {
            tip = '继续拼写，或选择下方的拼音';
        } else if (this._py) {
            tip = '数字选字　空格确认　- / = 翻页';
        } else {
            tip = done && this._editWindow.name() ? '可继续输入　Tab 英文　回车确定' : '逐字输入拼音　ü 用 v　Tab 英文';
        }
        if (this._editWindow._nameTip !== tip) {
            this._editWindow._nameTip = tip;
            this._editWindow.refresh();
        }
    };
    input.refresh = function () {
        if (!this._editWindow) return;
        this.contents.clear();
        var keys = this._keys = [], self = this, h = this.lineHeight();
        if (this._latin) {
            keys = this._keys = latin[this._page].slice(0, 88);
            keys[87]='空格'; keys[88]='换页'; keys[89]='确定'; keys[90]='中文'; keys[91]='退格';
        } else {
            letters.forEach(function(row, n) {
                for (var i=0; i<row.length; i++) keys[n*10+i]=row[i].toUpperCase();
            });
            keys[27]='退格'; keys[28]='英文'; keys[29]='选字';
            var suggestions = this.suggesting(), size = suggestions ? 20 : PAGE_SIZE;
            var group = suggestions ? prefixes[this._py] : this.lettersForName(), start = this._page * size;
            for (var j=0; j<size && j+start<group.length; j++) keys[FIRST+j]=group[start+j];
            if (suggestions) keys[29]='补全';
            keys[80]='清空'; keys[82]=this._editWindow._defaultName ? '恢复原名' : '职业名';
            keys[84]='上页'; keys[86]='下页'; keys[89]='确定';
            this.contents.fillRect(0, 3*h, this.contentsWidth(), h, '#18233a');
            this.changeTextColor(gold);
            this.drawText(this._py ? '拼音  ' + this._py : '常用字', 12, 3*h, 258);
            this.changeTextColor(ice);
            this.drawText((suggestions ? '补全  ' : '')+(this._page+1)+' / '+this.pageCount(), 300, 3*h, 288, 'right');
        }
        this._rows = [];
        keys.forEach(function (c, i) {
            if (!c) return;
            var r = self.itemRect(i), row = r.y/h;
            (self._rows[row] || (self._rows[row]=[])).push(i);
            var action = self._latin ? i>=88 : (i>=27 && i<30) || i>=80;
            if (!self._latin && !suggestions && i >= FIRST && i < FIRST+10) {
                var size = self.contents.fontSize;
                self.contents.fontSize=12;
                self.changeTextColor(ice);
                self.drawText(String((i-FIRST+1)%10),r.x+3,r.y,12,'center');
                self.contents.fontSize=size;
            }
            self.changeTextColor(i===DONE ? gold : action || (suggestions && i>=FIRST && i<80) ? ice : self.normalColor());
            if (!self._latin && i<27 && !prefixes[self._py+c.toLowerCase()]) self.changePaintOpacity(false);
            if (!self._latin && self.pageCount()===1 && [84,86].indexOf(i)>=0) self.changePaintOpacity(false);
            self.drawText(c,r.x,r.y,r.width,'center');
            self.changePaintOpacity(true);
        });
        if (this._latin) this._rows[8].sort(function(a,b) {return self.itemRect(a).x-self.itemRect(b).x;});
        this.resetTextColor();
        if (!keys[this._index]) this._index = keys[FIRST] ? FIRST : 29;
        this.updateCursor();
        this.setTip();
    };
// Use the same key rectangles for the D-pad, keyboard arrows and mouse.
    input.moveKey = function (dx, dy, wrap) {
        if (!this._keys[this._index]) return;
        var r = this.itemRect(this._index), row = r.y/this.lineHeight();
        var indexes = this._rows[row], col = indexes.indexOf(this._index);
        if (dx) {
            var next = col + dx;
            if (!wrap && (next<0 || next>=indexes.length)) return;
            this.select(indexes[(next+indexes.length)%indexes.length]);
        } else {
            var dest = row;
            do {
                dest += dy;
                if (!wrap && (dest<0 || dest>=9)) return;
                dest = (dest+9)%9;
            } while (!this._rows[dest]);
            var x = r.x + r.width/2, best = Infinity, key = this._index, self = this;
            this._rows[dest].forEach(function (i) {
                var rect = self.itemRect(i), d = Math.abs(x-rect.x-rect.width/2);
                if (d < best) { best=d; key=i; }
            });
            this.select(key);
        }
    };
    input.cursorLeft  = function (wrap) { this.moveKey(-1, 0, wrap); };
    input.cursorRight = function (wrap) { this.moveKey( 1, 0, wrap); };
    input.cursorUp    = function (wrap) { this.moveKey( 0,-1, wrap); };
    input.cursorDown  = function (wrap) { this.moveKey( 0, 1, wrap); };
    input.turn = function (delta) {
        var n = this.pageCount();
        if (n<=1) return;
        this._page = (this._page+delta+n)%n;
        this.refresh();
    };
    input.cursorPagedown = function () { this.turn(1); };
    input.cursorPageup = function () { this.turn(-1); };
    input.hitTest = function (x,y) {
        x -= this.padding; y -= this.padding;
        for (var i=0; i<this._keys.length; i++) {
            if (!this._keys[i]) continue;
            var r = this.itemRect(i);
            if (x>=r.x && x<r.x+r.width && y>=r.y && y<r.y+r.height) return i;
        }
        return -1;
    };
    input.onTouch = function (triggered) {
        if (!triggered) return;
        var i = this.hitTest(this.canvasToLocalX(TouchInput.x), this.canvasToLocalY(TouchInput.y));
        if (i>=0) {
            this._pad = false;
            this.select(i);
            this.processOk();
        }
    };

    input.changeMode = function () {
        this._latin = !this._latin;
        this._page = 0;
        this._py = '';
        this._index = 0;
        this.refresh();
        SoundManager.playCursor();
    };
    input.typeLetter = function (c, direct) {
        var py = this._py+c.toLowerCase();
        if (this._editWindow.name().length>=this._editWindow._maxLength || !prefixes[py]) {
            SoundManager.playBuzzer();
            return;
        }
        this._lastLetter = direct ? 0 : this._index;
        this._py = py;
        this._page = 0;
        if (direct) this._index = dictionary[py] ? FIRST : 29;
        this.refresh();
        SoundManager.playCursor();
    };
    input.addChar = function (ch, direct) {
        if (!ch || !this._editWindow.add(ch)) {
            SoundManager.playBuzzer();
            return;
        }
        if (this._py) {
            this._py = '';
            this._page = 0;
            this._index = this._lastLetter;
        }
        if (direct || this._editWindow.name().length===this._editWindow._maxLength) this._index = DONE;
        this.refresh();
        SoundManager.playOk();
    };
    input.pick = function (direct) {
        if (this.suggesting()) {SoundManager.playBuzzer();return;}
        this.addChar(this._keys[this.isCandidate() ? this._index : FIRST], direct);
    };
    input.processBack = function (direct) {
        if (this._py) {
            this._py = this._py.slice(0,-1);
            this._page = 0;
            if (direct || this.isCandidate()) this._index = this._py ? (dictionary[this._py] ? FIRST : 29) : this._lastLetter;
        } else if (!this._editWindow.back()) return;
        this.refresh();
        SoundManager.playCancel();
    };
    input.processJump = function () {
        var target = this._py ? FIRST : DONE;
        if (!this._keys[target]) {SoundManager.playBuzzer();return;}
        this.select(this._index === target ? (this._latin ? 0 : this._lastLetter) : target);
        SoundManager.playCursor();
    };
    input.finish = function () {
        if (this._py) {this.pick(true);return;}
        if (!this._editWindow.name().trim()) { SoundManager.playBuzzer(); return; }
        this.deactivate();
        this.onNameOk();
    };
    input.processOk = function () {
        if (!this.active) return;
        var i = this._index, key = this._keys[i];
        if (!key) return;
        if (i===DONE) return this.finish();
        if (this._latin) {
            if (i===88) {this.turn(1); SoundManager.playCursor();}
            else if (i===90) this.changeMode();
            else if (i===91) this.processBack();
            else this.addChar(i===87 ? ' ' : key, false);
        } else if (i<27) this.typeLetter(key, false);
        else if (i===27) this.processBack();
        else if (i===28) this.changeMode();
        else if (i===29) {
            if (this._keys[FIRST]) {this.select(FIRST);SoundManager.playCursor();}
            else SoundManager.playBuzzer();
        } else if (i>=FIRST && i<80 && this.suggesting()) {
            this._py = key;
            this._page = 0;
            this._index = FIRST;
            this.refresh();
            SoundManager.playCursor();
        } else if (this.isCandidate()) this.pick(false);
        else if (i===80 || i===82) {
            var editor = this._editWindow;
            this._py = '';
            this._page = 0;
            editor._name = i===82 ? (editor._defaultName || editor._actor.currentClass().name).slice(0,editor._maxLength) : '';
            editor._index = editor._name.length;
            editor.refresh();
            this._index = i===82 ? DONE : 0;
            this.refresh();
            SoundManager.playOk();
        } else if ((i===84 || i===86) && this.pageCount()>1) {
            this.turn(i===84 ? -1 : 1);
            SoundManager.playCursor();
        }
    };
    input.processHandling = function () {
        if (!this.isOpenAndActive()) return;
        if (!this._pad && Input._gamepadStates.some(function (buttons) { return buttons && buttons.some(Boolean); })) this._pad=true;
        this.setTip();
        if (Input.isRepeated('cancel')) this.processBack();
        else if (Input.isTriggered('menu')) this.changeMode();
        else if (Input.isTriggered('shift')) this.processJump();
        else if (Input.isTriggered('ok')) this.processOk();
    };

    // MV binds Q/W/X/Z and Space to menu commands. Intercept them before MV
    // only while the name screen is active. Other scenes keep the original key map.
    function keyboard(e) {
        var scene = SceneManager._scene, w = scene && scene._inputWindow;
        if (!(scene instanceof Scene_Name) || !scene.isActive() || !w || !w.isOpenAndActive() ||
            e.ctrlKey || e.altKey || e.metaKey) return;
        var key = e.key || '';
        if (key==='Process' || key==='Unidentified' || key==='Dead' || !key) {
            if (/^Key[A-Z]$/.test(e.code)) key=e.shiftKey ? e.code[3] : e.code[3].toLowerCase();
            else if (/^(?:Digit|Numpad)[0-9]$/.test(e.code)) key=e.code.slice(-1);
        }
        if (!/^[a-zA-Z0-9üÜ =-]$/.test(key) && ['Shift','Tab','Backspace','Enter'].indexOf(key)<0) return;
        if (key==='Enter' && w._index!==DONE && !w.isCandidate()) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        if (key==='Shift' || (e.repeat && key!=='Backspace')) return;
        w._pad=false;
        if (key==='Tab') w.changeMode();
        else if (key==='Backspace') w.processBack(true);
        else if (key==='Enter') {
            if (w.isCandidate()) w.pick(true);
            else w.finish();
        } else if (w._latin) w.addChar(key, true);
        else if (key===' ') w.pick(true);
        else if (key==='-' || key==='=') {
            if (w.pageCount()>1) {w.turn(key==='-' ? -1 : 1);SoundManager.playCursor();}
        } else if (/^\d$/.test(key)) w.addChar(w.suggesting() ? '' : w._keys[FIRST+(Number(key)+9)%10], true);
        else w.typeLetter(key.replace(/[üÜ]/,'v'), true);
        w.setTip();
    }
    var start = Scene_Name.prototype.start, stop = Scene_Name.prototype.stop;
    Scene_Name.prototype.start = function () {
        start.call(this);
        window.addEventListener('keydown', keyboard, true);
    };
    Scene_Name.prototype.stop = function () {
        window.removeEventListener('keydown', keyboard, true);
        stop.call(this);
    };
})();
