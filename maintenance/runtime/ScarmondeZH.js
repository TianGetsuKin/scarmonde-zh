/* Scarmonde | 简体中文 | MV 1.6.1. No save-data extensions. */
(function (L) {
    'use strict';
    var font = 'ScarmondePixel';
    Graphics.loadFont(font, 'fonts/scarmonde-pixel.ttf');
    var fontReady = Scene_Boot.prototype.isGameFontLoaded;
    Scene_Boot.prototype.isGameFontLoaded = function () {
        return fontReady.call(this) && Graphics.isFontLoaded(font);
    };
    // Guard each string against mismatched data from other game versions.
    function key(text) {
        var x = 2166136261;
        for (var i=0; i<text.length; ++i) x = Math.imul(x ^ text.charCodeAt(i), 16777619);
        return text.length+':'+(x>>>0).toString(36);
    }
    function lookup(category, text) {
        return text && L[category][key(text)] || text;
    }
    var localized = null;
    var ready = DataManager.isDatabaseLoaded;
    DataManager.isDatabaseLoaded = function () {
        if (!ready.call(this)) return false;
        if (localized !== $dataSystem) {
            Object.keys(L.data).forEach(function (db) {
                var base = window['$data'+db];
                L.data[db].forEach(function (item) {
                    var path = item[0], target = base;
                    for (var j=0; target && j<path.length-1; j++) target = target[path[j]];
                    if (!target) return;
                    var leaf = path[path.length-1], text = target[leaf];
                    if (typeof text !== 'string' || key(text) !== item[1]) return;
                    target[leaf] = item[2];
                    if (leaf === 'name') {
                        // CounterControl builds this label from the English skill name on load.
                        // Respect any explicit counter-name override in the source.
                        if (db==='Skills' && target.counterName===Yanfly.Param.CounterFmt.format(text) &&
                            !/<Counter Name:/i.test(target.note)) {
                            target.counterName=target.id===1 && text==='Attack'
                                ? '反击' : Yanfly.Param.CounterFmt.format(item[2]);
                        }
                        ['battleDisplayText','commandAttackText','commandGuardText'].forEach(function(prop) {
                            if (target[prop] === text) target[prop]=item[2];
                        });
                    }
                });
            });
            $dataStates.forEach(function(s) {
                if (!s) return;
                var m = /<Help Description>([\s\S]*?)<\/Help Description>/i.exec(s.note);
                var state = L.th[s.id], help = m ? m[1].trim() : '';
                if (state && key(help) === state[0]) help=state[1];
                s.description = '\\i['+s.iconIndex+']'+s.name+(help ? '　'+help : '');
            });
            localized = $dataSystem;
        }
        return true;
    };
    // Only change display buffers. The interpreter's list, branch indices,
    // event names, script parameters and serialized event scripts remain native.
    // Several chests share a message but grant different loot. Only match
    // confirmed fixed awards in the same branch. Do not alter the inventory.
    function rewardMatch(list, start, expected) {
        if (!list || start<expected.length || !list[start] || list[start].code!==101) return false;
        return expected.every(function(grant,i) {
            var op=list[start-expected.length+i], p=op.parameters;
            return op.indent===list[start].indent && op.code===grant[0] && p[0]===grant[1] &&
                p[1]===0 && p[2]===0 && p[3]===grant[2];
        });
    }
    var dialogue = Game_Interpreter.prototype.command101;
    Game_Interpreter.prototype.command101 = function () {
        var free = !$gameMessage.isBusy(), start = this._index;
        var result = dialogue.apply(this,arguments);
        if (free && $gameMessage._texts.length) {
            var raw = $gameMessage._texts.map(function (t) {return t.replace(/^<WordWrap>/i,'');}).join('\n');
            var h=key(raw), zh=L.d[h], awards=L.awards[h];
            if (awards) for (var j=0;j<awards.length;++j) {
                if (rewardMatch(this._list,start,awards[j][0])) { zh=awards[j][1];break; }
            }
            if (zh) $gameMessage._texts = ['<WordWrap>'+zh];
        }
        return result;
    };
    // BigChoiceLists compares this._choices[index] to command 402 by raw STRING.
    // Only the window-facing accessor is localized; never change those keys.
    var choices = Game_Message.prototype.choices;
    Game_Message.prototype.choices = function () {
        return choices.call(this).map(function (t) {return lookup('q',t);});
    };
    var add = Game_Message.prototype.add;
    Game_Message.prototype.add = function (s) {
        return add.call(this, this.scrollMode() ? lookup('z',s) : s);
    };
    var displayName = Game_Map.prototype.displayName;
    Game_Map.prototype.displayName = function () {
        return lookup('m', displayName.call(this));
    };
    Window_Options.prototype.booleanStatusText=function(value) {return value?'开':'关';};
    Window_TitleCommand.prototype.itemTextAlign=function(){return 'center';};
    var command = Window_Command.prototype.addCommand;
    Window_Command.prototype.addCommand = function (name, symbol, enabled, ext) {
        if (symbol === 'quit' && name === 'Quit Game') name = L.quit;
        return command.call(this,name,symbol,enabled,ext);
    };
    // The name entry screen is integrated from NameInput.js at build time.
    // Class 13 is the blank placeholder until a character has been created.
    var actorInfo=Window_MenuStatus.prototype.drawItemStatus;
    Window_MenuStatus.prototype.drawItemStatus=function (i) {
        var a=$gameParty.members()[i];
        if (a && a._classId===13 && !a.name()) {
            var r=this.itemRect(i);
            this.changePaintOpacity(false);
            this.drawText('尚未选择职业',r.x,r.y+(r.height-this.lineHeight())/2,r.width,'center');
            this.changePaintOpacity(true);
            return;
        }
        actorInfo.call(this,i);
    };
    var menuName=Window_MenuStatus.prototype.drawActorName;
    Window_MenuStatus.prototype.drawActorName=function(actor,x,y,width) {
        var free=width-this.textWidth(actor.currentClass().name)-12;
        menuName.call(this,actor,x,y,Math.max(80,free));
    };
    // The stock menu leaves 156 px before the class name. A player can enter
    // 8 full-width Chinese characters (192 px). Grow only the first column of
    // the header, leaving the fixed HP/MP gauges below in their original slots.
    var simple=Window_Base.prototype.drawActorSimpleStatus;
    Window_Base.prototype.drawActorSimpleStatus=function(actor,x,y,width) {
        var gap=12, pad=Window_Base._faceWidth+2*Yanfly.Param.TextPadding;
        var nameWidth=Math.ceil(this.textWidth(actor.name()));
        if (nameWidth+gap<=pad) return simple.apply(this,arguments);
        var line=this.lineHeight(), total=Math.min(width || this.contents.width-x,this.contents.width-x);
        var title=actor.currentClass().useNickname?actor.nickname():actor.currentClass().name;
        var shift=Math.min(nameWidth+gap, total-this.textWidth(title));
        if (shift<=gap) return simple.apply(this,arguments);
        this.drawActorName(actor,x,y,shift-gap);
        this.drawActorClass(actor,x+shift,y,total-shift);
        this.drawActorLevel(actor,x,y+line);
        this.drawActorIcons(actor,x,y+line*2,pad-gap);
        var gauge=total-pad-this.textPadding();
        this.drawActorHp(actor,x+pad,y+line,gauge);
        this.drawActorMp(actor,x+pad,y+line*2,gauge);
        if (Yanfly.Param.MenuTpGauge) this.drawActorTp(actor,x+pad,y+line*3,gauge);
    };
    // BattleUIFineTune estimates name length in Latin digits. Count actual pixels
    // so a short name keeps the default layout and status icons retain priority.
    var basic=Window_BattleStatus.prototype.drawBasicArea;
    Window_BattleStatus.prototype.drawBasicArea=function(rect,actor) {
        var ideal=this.textWidth(actor.name())+8;
        if (ideal<=this.textWidth('0')*10+6) return basic.apply(this,arguments);
        var size=Window_Base._iconWidth;
        var space=Math.max(64,rect.width-Math.max(4,actor.allIcons().length)*size);
        var width=Math.min(ideal,space), text=actor.name();
        if (this.textWidth(text)>width-6) {
            while(text.length>1 && this.textWidth(text+'…')>width-6) text=text.slice(0,-1);
            text+='…';
        }
        this.changeTextColor(this.hpColor(actor));
        this.drawText(text,rect.x,rect.y,width);
        this.drawActorIcons(actor,rect.x+width,rect.y,rect.width-width);
    };
    // 12px pixel font at integral scale for body text, with native title art.
    var beforeText = Bitmap.prototype.drawText, beforeMeasure = Bitmap.prototype.measureTextWidth;
    function withFont(b, fn, args) {
        if (b.fontFace !== 'GameFont' || b.fontSize>=60) return fn.apply(b,args);
        var face=b.fontFace, size=b.fontSize, ow=b.outlineWidth;
        b.fontFace=font;
        b.fontSize=size>=43 ? 36 : (size<19 ? 12 : 24);
        b.outlineWidth=Math.min(ow,2);
        try { return fn.apply(b,args); }
        finally { b.fontFace=face; b.fontSize=size; b.outlineWidth=ow; }
    }
    Bitmap.prototype.drawText = function () {return withFont(this,beforeText,arguments);};
    Bitmap.prototype.measureTextWidth = function () {return withFont(this,beforeMeasure,arguments);};
    var scroll = Window_ScrollText.prototype.refresh;
    Window_ScrollText.prototype.refresh = function () {
        var intro = this._text.indexOf('龙神正唤你前来')>=0;
        if (!intro) return scroll.call(this);
        var self=this;
        this._text=this._text.split('\n').map(function(t) {
            if (!t || t==='<br>') return t;
            var chars=t.replace(/\\\w+\[\d+\]/g,'').length;
            var padding=Math.max(0, Math.round((self.contentsWidth()-chars*36)/36));
            return new Array(padding+1).join(' ')+t;
        }).join('\n');
        return scroll.call(this);
    };
    // Break plain speech at phrase boundaries when possible. Penalize a lonely
    // one- or two-character line, while keeping the original paragraph breaks.
    function flow(win, p, width) {
        if (p.indexOf('\x1b')>=0 || win.textWidth(p)<=width) return p;
        var n=p.length, cost=[], next=[], sums=[0], widths=Object.create(null);
        var open='「『（《【', close='，。！？；：、」』）》】％%!?';
        for (var i=0;i<n;i++) {
            var ch=p.charAt(i);
            if (widths[ch]===undefined) widths[ch]=win.textWidth(ch);
            sums.push(sums[i]+widths[ch]);
        }
        cost[n]=0;
        for (var a=n-1;a>=0;--a) {
            cost[a]=Infinity;
            for (var b=a+1;b<=n;++b) {
                var used=sums[b]-sums[a];
                if (used>width) break;
                var c=p.charAt(b-1), d=p.charAt(b);
                if (b<n && (open.indexOf(c)>=0 || close.indexOf(d)>=0 ||
                  (c===d && (c==='…'||c==='—')) || /[0-9a-zA-Z]/.test(c) && /[0-9a-zA-Z]/.test(d))) continue;
                var ragged=(width-used)/24;
                var score=cost[b]+500+ragged*ragged*(b===n?0.2:1);
                if (b===n && used<144) score+=160;
                if (b<n && '。！？”」』…'.indexOf(c)<0) score+=('，；：、'.indexOf(c)<0 ? 36 : 8);
                if (score<cost[a]) {cost[a]=score;next[a]=b;}
            }
        }
        if (!isFinite(cost[0])) return p;
        var lines=[];
        for (var start=0;start<n;start=next[start]) lines.push(p.substring(start,next[start]));
        return lines.join('\n');
    }
    var speech=Window_Message.prototype.convertEscapeCharacters;
    Window_Message.prototype.convertEscapeCharacters=function(text) {
        var result=speech.call(this,text);
        if (!this._wordWrap || !/[\u3400-\u9fff]/.test(result)) return result;
        var win=this, width=win.contents.width-win.newLineX();
        return result.split('\n').map(function(p) {return flow(win,p,width);}).join('\n');
    };
    // Both Window_Base and Galv's captured message renderer dispatch this check
    // through YEP. NewLine consumes a space in English, but no CJK character.
    var checkWrap=Window_Base.prototype.checkWordWrap;
    Window_Base.prototype.checkWordWrap=function(s) {
        if (!s || !this._wordWrap || this._checkWordWrapMode) return false;
        if (s.scCjk===undefined) s.scCjk=/[\u3400-\u9fff]/.test(s.text);
        if (!s.scCjk) return checkWrap.call(this,s);
        if (s.x<=s.left) return false;
        var i=s.index, text=s.text;
        var next=text.slice(i).match(/^(?:[「『（《【]*)(?:[0-9]+(?:[.,][0-9]+)*|[A-Za-z]+|……|——|.)[，。！？；：、」』）》】％%!?]*[」』）》】]*/);
        var token=next?next[0]:text.charAt(i);
        if (s.x+this.textWidth(token)>this.wordwrapWidth()) {
            s.index--;
            return true;
        }
        return false;
    };
    // Replace the English text sprites at draw time, leaving digits and assets intact.
    function messageBitmap(label,w,h,px,outline) {
        var b=new Bitmap(w,h);
        b.fontFace=font; b.fontSize=px; b.outlineWidth=0;
        if (outline) {
            b.textColor='#130f1b';
            for (var i=-2;i<=2;i+=2) for (var j=-2;j<=2;j+=2) {
                if (i || j) b.drawText(label,i,j,w,h,'center');
            }
        }
        b.textColor='#ffffff';
        b.drawText(label,0,0,w,h,'center');
        return b;
    }
    var popupLabels=Object.create(null);
    function popup(self,word,y) {
        var sp=self.createChildSprite();
        if (!popupLabels[word]) popupLabels[word]=messageBitmap(word,84,32,24,2);
        sp.bitmap=popupLabels[word];
        sp.setFrame(0,0,84,32);
        sp.dy=0; sp.anchor.y=y;
    }
    Sprite_Damage.prototype.createCrit=function () { popup(this,'暴击！',2.25); };
    Sprite_Damage.prototype.createMiss=function () { popup(this,'未命中',1); };
    Scene_Gameover.prototype.createBackground=function () {
        this._backSprite=new Sprite(messageBitmap('游戏结束',Graphics.width,Graphics.height,36,0));
        this.addChild(this._backSprite);
    };
    var paint = Graphics._paintUpperCanvas;
    Graphics._paintUpperCanvas=function () {
        if (!this._upperCanvas || !this._loadingImage || this._loadingCount<20) return paint.call(this);
        this._clearUpperCanvas();
        var c=this._upperCanvas.getContext('2d');
        c.save(); c.globalAlpha=((this._loadingCount-20)/30).clamp(0,1);
        c.textAlign='center'; c.textBaseline='middle'; c.fillStyle='white';
        c.font='24px '+font+', sans-serif'; c.fillText('读取中…',this._width/2,this._height/2);
        c.restore();
    };
})(window.ScarmondeLocale);
