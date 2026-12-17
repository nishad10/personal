---
title: "Steganography [ folder -> image ]"
date: "2020-10-31"
summary: "What I learned about steganography after the youtube-dl takedown, and a walkthrough of turning a whole folder into a single image and back."
originalUrl: "https://dev.to/nishad10/steganography-folder-image-5d0m"
project: "file2png"
tags: ["Steganography", "ImageMagick", "Shell"]
imageFallbacks:
  "/blog/steganography-terminal-output.webp": "https://dev-to-uploads.s3.amazonaws.com/i/7f5qu0qfh7e4p8wuipyc.png"
  "/blog/steganography-youtube-dl-as-image-preview.webp": "https://dev-to-uploads.s3.amazonaws.com/i/3vipdj6nft67kz6ur163.png"
edited: "Dec 2026"
editNote: "Tidied up for grammar and clarity, and corrected a few technical details (image size order, bit depth, the pixel maths). Notes added in this edit are marked. The original text is on DEV."
---

I spent the last two days reading and learning some cool things related to steganography. After the recent youtube-dl takedown, I saw a few tweets with images and videos that were actually the project's source code repository in image or video form, which piqued my interest. In this post, I will go over steganography in general and then walk you through how to convert a folder into a single image file that can be shared and later restored to the original folder.

You can skip directly to the walkthrough if you want. Here is what I am covering:

- [Steganography](#steganography)
- [youtube-dl](#youtube-dl)
- [Walkthrough](#converting-a-folder-to-an-image)

## Steganography

The way I see it, steganography is about hiding data or a message inside something else (a file) and then distributing the file the data is hidden in. Steganography is best used when encryption isn't a viable option. Encryption is visible, in the sense that anyone who sees an encrypted file knows it is probably hiding something. Steganography is a much subtler way of hiding things. That's all I am going to say about it, as my knowledge of it is limited. Here is a resource if you want to read more:

[Wikipedia: Steganography](https://en.wikipedia.org/wiki/Steganography)

*Note added Dec 2026: strictly speaking, steganography means hiding data so that nobody suspects it is there, usually inside an ordinary-looking picture or file. The walkthrough below does something simpler: it stores a file's bytes as the pixels of an image. The result looks like coloured noise and anyone with the image can turn it back into the file, so it is an encoding, not real hiding.*

## youtube-dl

The only reason I started to dig deeper into steganography was youtube-dl. I knew about the concept and had used `steghide` once or twice before, but that's about it. This is a huge topic of discussion right now. Without delving too deep into it, here is what's happening: youtube-dl is an open-source command-line program that a lot of people use to download videos from YouTube and many other sites. The RIAA issued a [DMCA takedown notice](https://github.com/github/dmca/blob/master/2020/10/2020-10-23-RIAA.md) and GitHub took down the repository. I stumbled upon a tweet that made me want to try implementing this method of converting files to images myself.

What's happening here? People decided to convert the repository (the folder that contains the source files of youtube-dl) into images and even videos!

[https://www.youtube.com/embed/hyqLv2_zBdA](https://www.youtube.com/embed/hyqLv2_zBdA)

Having seen the end result with a real-life use case, I really wanted to try it out. In the same thread, someone shared a [shell script](https://github.com/rekcuFniarB/File2PNG) that converts files to images, so I [forked](https://github.com/nishad10/File2PNG) it and started playing around with it.

*Note added Dec 2026: GitHub reinstated the youtube-dl repository on November 16, 2020, a little over two weeks after this post, and [wrote about why](https://github.blog/news-insights/policy-news-and-insights/standing-up-for-developers-youtube-dl-is-back/).*

## Converting a Folder to an Image

Alright, so let's say we want to do the same as above. There are a lot of tools available to convert files to other formats, including images. Some tools focus on steganography in general; `steghide` is a commonly used one. In this case, though, we will be using ImageMagick.

[Download and install](https://imagemagick.org/script/download.php) it if you haven't already. Once you are done, take a look at the [convert](https://imagemagick.org/script/convert.php) program. This is what we will be using as the core. You can follow an example or two from that page to make sure everything is working. Now let's see how it is supposed to work in our case. We want to do something like this:

```
convert -size ${width}x${height} -depth $depthValue RGB:"$INFILE" PNG00:"$OUTFILE"
```

### Flags and their meanings

`convert` => The ImageMagick program we want to run

[-size](https://imagemagick.org/script/command-line-options.php#size) => The size of our output image, as width x height in pixels

[-depth](https://imagemagick.org/script/command-line-options.php#depth) => The number of bits in a color sample within a pixel

[RGB/PNG00](https://imagemagick.org/script/formats.php) => The formats we are converting from and to. `INFILE` is the file we want to convert and `OUTFILE` is the name of the image to create.

You may notice that there are some variables in the above command that we don't know yet:

`$width $height $depthValue`

Let's start with **depthValue**. You can read more about it in the link above, but the depths we usually work with are 8 or 16 bits per color sample. Some websites don't like 16-bit images and may modify the image, which would destroy our data. I am using 8 in my shell script, but this can be changed as you wish. Whatever you pick affects the width and height.

**Width** and **height** are the lengths of the image's sides in pixels. So how big should the image be for the file to fit in it? To find out, we can do some simple math. This is what I do in my shell script. We need the total number of pixels required. Think of it as the area of a rectangle, where the rectangle is the image.

### Total number of pixels

The total is simply width x height. Once we know how many pixels we need, we can take the square root and get a nice square, where width = height and width x height = total pixels. (The script rounds the side up, so there is always enough room.)

Alright, how do you get the total pixels needed?

We use the equation below:

*Size of file (bytes) / bytes per pixel = pixels*

#### File size (bytes)

In the shell script, we use some command-line tools to get the size in bytes of the file we want to convert.

#### Bytes per pixel

This is where we use the depth we defined before. We are using RGB, so every pixel holds 3 color samples (R, G and B). Multiply that by the depth (bits per sample) to get the number of bits in one pixel, then divide by 8 to convert bits to bytes. It looks something like this:

*PIXBYTE = ( $depthValue \* 3 / 8 )*

With a depth of 8, that is 3 bytes per pixel, so three bytes of our file fit in every pixel.

We are almost done! Now we have everything we need to use `convert`. You can see how it all comes together in my [shell script](https://github.com/nishad10/File2PNG/blob/master/file2png). This works on most files; however, I had issues converting .tar.gz and .zip files to images. ImageMagick's `convert` was complaining about the file formats and throwing an error while reading the file as RGB.

I fixed that by using the command-line `cat` program to feed the file to `convert`. We use `cat` to output our .tar.gz file (or any other file) and then use that output as the input for `convert`, using a command-line [pipe](https://www.geeksforgeeks.org/piping-in-unix-or-linux/). The `|` operator takes the output of the command on its left and feeds it as input to the command on its right. Writing `RGB:-` tells `convert` to read the raw RGB data from that input and not from a named file.

Our final tweaked command looks something like this:

```
cat "${INFILE}" | convert -size ${WIDTH}x${HEIGHT} -depth $depthValue RGB:- "$OUTFILE"
```

*Note added Dec 2026: a likely reason for the .tar.gz error is that ImageMagick treats a file name ending in .gz as a compressed image and tries to unzip it before reading it. Piping the file in hides the name, so the bytes are read as they are. This explanation has not been re-tested.*

Let's finish by accomplishing our objective: converting a folder to an image and then restoring it. I'll be converting the youtube-dl repo to a single image.

### This is how it looked on my end

[![Terminal output of the script converting the youtube-dl folder to an image and restoring it](/blog/steganography-terminal-output.webp)](https://dev-to-uploads.s3.amazonaws.com/i/7f5qu0qfh7e4p8wuipyc.png)

This was the first time I played around with file conversions and images. Let me know if I misunderstood anything, and feel free to correct me on anything above.

### Here is the image our program created

Download here: [https://dev-to-uploads.s3.amazonaws.com/i/3vipdj6nft67kz6ur163.png](https://dev-to-uploads.s3.amazonaws.com/i/3vipdj6nft67kz6ur163.png)

![The youtube-dl repository stored as a single square image of coloured noise](/blog/steganography-youtube-dl-as-image-preview.webp)

*The picture above is a small preview. Use the download link for the full-size image, which is the one that can be restored to the original folder.*
