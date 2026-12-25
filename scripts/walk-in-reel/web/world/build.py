h=open('head.html').read();open('site/index.html','w').write(h+'<script>{\n'+open('walk.js').read().replace('/*DATA*/',open('data.json').read())+'}</script>\n</body></html>\n')
