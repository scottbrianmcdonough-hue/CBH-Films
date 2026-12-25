cd /home/user/walk-demo/v3
{ for r in 866:882 882:898 898:914 914:930 930:946 946:962 962:978 978:994 994:1010 1010:1026 1026:1028 0:32 32:64 64:96 96:126 428:460 460:492 492:524 524:556 556:585 795:830 830:866; do echo film_ice.js $r; done; for r in 76:95 95:114 114:132; do echo film_open.js $r; done; } | xargs -P4 -L1 node > ice.log 2>&1
ls film_ice | wc -l; ls film_open | wc -l
/home/user/stories3d/v/bin/python words.py ice "A walk to the house, LinkedIn loop"
echo FINISHED
