import { expect } from 'chai';
import ByteStream from '../src/byteStream';
import findItemDelimitationItemAndSetElementLength from '../src/findItemDelimitationItem';
import littleEndianByteArrayParser from '../src/littleEndianByteArrayParser';

describe('findItemDelimitationItemAndSetElementLength', () => {

  function createElement () {
    return {
      tag: 'x00091010',
      length: 4294967295,
      dataOffset: 0
    };
  }

  it('should set the length up to the end of the item delimitation item', () => {
    // Arrange
    const byteArray = new Uint8Array([
      0x41, 0x42,
      0xFE, 0xFF, 0x0D, 0xE0, 0x00, 0x00, 0x00, 0x00,
      0x43, 0x44
    ]);
    const byteStream = new ByteStream(littleEndianByteArrayParser, byteArray);
    const element = createElement();

    // Act
    findItemDelimitationItemAndSetElementLength(byteStream, element);

    // Assert
    expect(element.length).to.equal(10);
    expect(byteStream.position).to.equal(10);
    expect(byteStream.warnings.length).to.equal(0);
  });

  it('should add a warning if the item delimitation item has a non zero length', () => {
    // Arrange
    const byteArray = new Uint8Array([
      0x41, 0x42,
      0xFE, 0xFF, 0x0D, 0xE0, 0x01, 0x00, 0x00, 0x00
    ]);
    const byteStream = new ByteStream(littleEndianByteArrayParser, byteArray);
    const element = createElement();

    // Act
    findItemDelimitationItemAndSetElementLength(byteStream, element);

    // Assert
    expect(element.length).to.equal(10);
    expect(byteStream.warnings.length).to.equal(1);
    expect(byteStream.warnings[0]).to.equal('encountered non zero length following item delimiter at position 6 while reading element of undefined length with tag x00091010');
  });

  it('should set the length to the end of the buffer if there is no item delimitation item', () => {
    // Arrange
    const byteArray = new Uint8Array([
      0x41, 0x42, 0x43, 0x44, 0x45, 0x46, 0x47, 0x48, 0x49, 0x4A
    ]);
    const byteStream = new ByteStream(littleEndianByteArrayParser, byteArray);
    const element = createElement();

    // Act
    findItemDelimitationItemAndSetElementLength(byteStream, element);

    // Assert
    expect(element.length).to.equal(10);
    expect(byteStream.position).to.equal(10);
    expect(byteStream.warnings.length).to.equal(0);
  });

  it('should throw an exception if the byteStream parameter is missing', () => {
    // Act
    const invoker = () => findItemDelimitationItemAndSetElementLength();

    // Assert
    expect(invoker).to.throw();
  });

});
