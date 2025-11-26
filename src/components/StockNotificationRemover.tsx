import React, { useEffect } from 'react';

const StockNotificationRemover: React.FC = () => {
  useEffect(() => {
    // Function to remove stock notifications
    const removeStockNotifications = () => {
      const stockSelectors = [
        // Text-based selectors
        '*:contains("Only")',
        '*:contains("left in stock")',
        '*:contains("left in stock!")',
        '*:contains("Only")',
        '*:contains("stock")',
        '*:contains("inventory")',

        // Class-based selectors
        '[class*="stock"]',
        '[class*="inventory"]',
        '[class*="quantity-warning"]',
        '[class*="low-stock"]',
        '.stock-warning',
        '.inventory-alert',
        '.low-stock-warning',

        // Attribute-based selectors
        '[data-testid*="stock"]',
        '[data-testid*="inventory"]',
        '[title*="stock"]',
        '[title*="inventory"]',

        // Color-based selectors (common warning colors)
        '.bg-orange-100',
        '.bg-yellow-100',
        '.bg-orange-50',
        '.bg-yellow-50',
        '.text-orange-600',
        '.text-yellow-600',

        // Border-based selectors
        '.border-orange-200',
        '.border-yellow-200',
      ];

      stockSelectors.forEach(selector => {
        try {
          // For text-based selectors, we need to handle differently
          if (selector.includes(':contains')) {
            const textToMatch = selector.match(/:contains\("([^"]+)"\)/)?.[1];
            if (textToMatch) {
              const allElements = document.querySelectorAll('*');
              allElements.forEach(element => {
                if (element.textContent?.toLowerCase().includes(textToMatch.toLowerCase())) {
                  const elementRect = element.getBoundingClientRect();
                  // Only hide if it's a small notification-like element
                  if (elementRect.width < 400 && elementRect.height < 100) {
                    (element as HTMLElement).style.display = 'none';
                    (element as HTMLElement).style.visibility = 'hidden';
                  }
                }
              });
            }
          } else {
            const elements = document.querySelectorAll(selector);
            elements.forEach(element => {
              (element as HTMLElement).style.display = 'none';
              (element as HTMLElement).style.visibility = 'hidden';
            });
          }
        } catch (error) {
          // Silently ignore selector errors
        }
      });

      // Additional text-based removal
      const walker = document.createTreeWalker(
        document.body,
        NodeFilter.SHOW_TEXT,
        null,
        false
      );

      const textNodes: Text[] = [];
      let node;
      while (node = walker.nextNode()) {
        if (node.nodeValue) {
          const text = node.nodeValue.toLowerCase();
          if (text.includes('only') && text.includes('left') && text.includes('stock')) {
            textNodes.push(node as Text);
          }
        }
      }

      textNodes.forEach(textNode => {
        const parent = textNode.parentElement;
        if (parent) {
          const rect = parent.getBoundingClientRect();
          if (rect.width < 400 && rect.height < 100) {
            parent.style.display = 'none';
            parent.style.visibility = 'hidden';
          }
        }
      });
    };

    // Run immediately
    removeStockNotifications();

    // Set up MutationObserver to catch dynamically added elements
    const observer = new MutationObserver(() => {
      removeStockNotifications();
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      characterData: true
    });

    // Also run periodically as a fallback
    const interval = setInterval(removeStockNotifications, 1000);

    return () => {
      observer.disconnect();
      clearInterval(interval);
    };
  }, []);

  return null; // This component doesn't render anything
};

export default StockNotificationRemover;