open('site2/index.html','w').write(open('page2.html').read().replace('/*SHAPES*/',open('shapes.json').read()))
