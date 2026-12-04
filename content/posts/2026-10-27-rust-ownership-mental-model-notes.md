---
slug: rust-ownership-mental-model-notes
title: 《深入浅出 Rust》读书笔记（一）：把所有权、借用与生命周期画成内存草图
category: 学习笔记
tags: [Rust, 系统编程, 读书笔记, 内存安全]
date: 2026-10-27
updated: 2026-10-29
featured: false
cover: ./assets/images/cover-library-light.jpg
summary: 初学 Rust 最容易和借用检查器（Borrow Checker）较劲。换一个视角，把 &T 与 &mut T 理解成编译期静态验证的「读写锁契约」，很多报错信息一下子就变得通情达理了。
---

写惯了带垃圾回收（GC）的 JavaScript/TypeScript 之后，刚接触 Rust 的前两周几乎每天都在和编译器报错打交道。这周读完《深入浅出 Rust》前半部分，试着用前端熟悉的状态不可变思维重新梳理了一遍所有权模型。

## 一、借用规则其实就是编译期的读写锁 {#sec-rwlock-analogy}

Rust 的核心所有权与借用铁律，本质上是为了在编译期彻底消除**「可变状态 + 共享别名（Shared Mutability）」**同时出现：

1. 同一作用域时刻，要么拥有**任意多个不可变引用 `&T`**（共享只读），要么只拥有**唯一一个可变引用 `&mut T`**（独占读写）。
2. 引用的存活区间绝不能超过被引用值（Owner）本身的生命周期，从根源杜绝悬垂指针（Dangling Pointer）。

```rust src/excerpt.rs
// 利用切片引用零拷贝提取文章首行标题，生命周期保证返回值不越过正文文本存活期
pub fn extract_first_heading<'a>(markdown: &'a str) -> Option<&'a str> {
    markdown
        .lines()
        .find(|line| line.starts_with("# "))
        .map(|line| line.trim_start_matches("# ").trim())
}
```

## 二、非词法作用域生命周期（NLL）带来的便利 {#sec-nll-tip}

早期学习资料里常提到引用会一直持续到花括号 `}` 结束，但现代 Rust 编译器早已支持 **Non-Lexical Lifetimes (NLL)**：只要某个只读借用在后续代码里不再被读取，它的借用期就会在最后一次使用处自动结束，紧接着声明 `&mut` 完全合法。

> [!TIP]
> 遇到生命周期标注困惑时，不要急着按编译器提示盲目加静态标注或到处 `.clone()`，先在纸上画出「谁持有堆内存、谁只是借来看一眼」，往往两分钟就能理顺。
