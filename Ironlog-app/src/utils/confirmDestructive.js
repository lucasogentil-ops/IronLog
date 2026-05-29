function confirmDestructive({
  title,
  message,
  confirmText = 'Delete',
  cancelText = 'Cancel',
  isWeb,
  confirm,
  alert,
  onConfirm
}) {
  if (isWeb) {
    if (confirm(`${title}\n\n${message}`)) {
      onConfirm();
    }
    return;
  }

  alert(title, message, [
    { text: cancelText, style: 'cancel' },
    {
      text: confirmText,
      style: 'destructive',
      onPress: onConfirm
    }
  ]);
}

module.exports = { confirmDestructive };
