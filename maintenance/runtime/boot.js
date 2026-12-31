// Installed after the engine's plug-in list, before PluginManager.setup.
(function (cfg) {
    'use strict';
    window.ScarmondeLocale = cfg;
    $plugins.forEach(function (plugin) {
        if (!plugin.status) return;
        var labels = cfg.plugins[plugin.name];
        if (labels) Object.keys(labels).forEach(function (key) {
            if (plugin.parameters[key] === labels[key][0]) plugin.parameters[key] = labels[key][1];
        });
    });
    // The locale plug-in must run last: YEP resolves names in its notetags on boot.
    $plugins.push({ name: 'ScarmondeZH', description: '简体中文', status: true, parameters: {} });
})(__STRINGS__);
