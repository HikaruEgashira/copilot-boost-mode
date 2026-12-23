# VS Code チャット統合

## 統合の仕組み

VS Codeの公開Language Model Chat Provider APIを使用して、複数のAIプロバイダーをチャットUIに統合。

## 実装の詳細

### プロバイダー登録
```typescript
vscode.lm.registerLanguageModelChatProvider("boost", {
  provideLanguageModelChatInformation: () => models,
  provideLanguageModelChatResponse: respond,
  provideTokenCount: countTokens,
});
```

### 対応機能
- ストリーミングレスポンス
- チャット履歴
- キャンセレーション
- ツール呼び出し

## ユーザーの体験

1. VS CodeのチャットUIを開く
2. プロバイダーを選択（Anthropic, OpenAI, Groq, Gemini, OpenRouter）
3. GitHub Copilot Chatと同じように使える

## 制限

- VS Code 1.104以降が必要

## モデルの振り分け

`src/extension.ts` は `boost` を1つだけ登録します。応答の生成とトークン数の計算は、選択した `model.id` に対応する内部プロバイダーに委譲します。
