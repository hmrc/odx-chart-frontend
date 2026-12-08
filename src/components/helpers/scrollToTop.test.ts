import scrollToTop from './scrollToTop';

  describe("scrollToTop", () => {
    it("should scroll to the top when main-content element exists", () => {
      const mockElement = {
        offsetTop: 100,
      } as HTMLElement;
      jest.spyOn(document, "getElementById").mockReturnValue(mockElement);

      scrollToTop();

      expect(document.getElementById).toHaveBeenCalledWith("#main-content");
      expect(document.body.scrollTop).toBe(100);
      expect(document.documentElement.scrollTop).toBe(100);
    });

    it("should use 0 as default position when element is not found", () => {
      jest.spyOn(document, "getElementById").mockReturnValue(null);

      scrollToTop();

      expect(document.body.scrollTop).toBe(0);
      expect(document.documentElement.scrollTop).toBe(0);
    });

    it("should set scroll position on both body and documentElement", () => {
      const mockElement = { offsetTop: 150 } as HTMLElement;
      jest.spyOn(document, "getElementById").mockReturnValue(mockElement);

      scrollToTop();

      expect(document.body.scrollTop).toBe(150);
      expect(document.documentElement.scrollTop).toBe(150);
    });
  });
